import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { forumAnswers, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const { id: postId } = await params;

    const answers = await db
      .select({
        id: forumAnswers.id,
        content: forumAnswers.content,
        isAcceptedSolution: forumAnswers.isAcceptedSolution,
        upvotes: forumAnswers.upvotes,
        createdAt: forumAnswers.createdAt,
        authorId: forumAnswers.authorId,
        authorName: users.fullName,
        authorAvatar: users.avatarUrl,
        authorUniversity: users.university,
        authorDepartment: users.department,
        authorRole: users.role,
        authorRank: users.rank,
      })
      .from(forumAnswers)
      .leftJoin(users, eq(forumAnswers.authorId, users.id))
      .where(eq(forumAnswers.postId, postId))
      .orderBy(desc(forumAnswers.upvotes), desc(forumAnswers.createdAt));

    return NextResponse.json({ answers });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const { id: postId } = await params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Please log in to submit an answer" }, { status: 401 });
    }

    const { content } = await req.json();
    if (!content || !content.trim()) {
      return NextResponse.json({ error: "Answer content cannot be empty" }, { status: 400 });
    }

    const inserted = await db
      .insert(forumAnswers)
      .values({
        postId,
        authorId: currentUser.id,
        content: content.trim(),
      })
      .returning();

    return NextResponse.json({ success: true, answer: inserted[0] });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
