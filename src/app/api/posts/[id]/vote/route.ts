import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { posts, postVotes } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const { id: postId } = await params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Please log in to vote" }, { status: 401 });
    }

    const { voteType } = await req.json(); // 'up' | 'down'
    if (!voteType || !["up", "down"].includes(voteType)) {
      return NextResponse.json({ error: "Invalid vote type" }, { status: 400 });
    }

    // Check existing vote
    const existingVotes = await db
      .select()
      .from(postVotes)
      .where(and(eq(postVotes.postId, postId), eq(postVotes.userId, currentUser.id)))
      .limit(1);

    const existing = existingVotes[0];

    if (!existing) {
      // Create new vote
      await db.insert(postVotes).values({
        postId,
        userId: currentUser.id,
        voteType,
      });

      if (voteType === "up") {
        await db.update(posts).set({ upvotes: sql`${posts.upvotes} + 1` }).where(eq(posts.id, postId));
      } else {
        await db.update(posts).set({ downvotes: sql`${posts.downvotes} + 1` }).where(eq(posts.id, postId));
      }

      return NextResponse.json({ success: true, action: "added", voteType });
    }

    if (existing.voteType === voteType) {
      // Toggle off
      await db.delete(postVotes).where(eq(postVotes.id, existing.id));
      if (voteType === "up") {
        await db.update(posts).set({ upvotes: sql`GREATEST(0, ${posts.upvotes} - 1)` }).where(eq(posts.id, postId));
      } else {
        await db.update(posts).set({ downvotes: sql`GREATEST(0, ${posts.downvotes} - 1)` }).where(eq(posts.id, postId));
      }

      return NextResponse.json({ success: true, action: "removed", voteType: null });
    }

    // Switched vote
    await db.update(postVotes).set({ voteType }).where(eq(postVotes.id, existing.id));

    if (voteType === "up") {
      await db
        .update(posts)
        .set({
          upvotes: sql`${posts.upvotes} + 1`,
          downvotes: sql`GREATEST(0, ${posts.downvotes} - 1)`,
        })
        .where(eq(posts.id, postId));
    } else {
      await db
        .update(posts)
        .set({
          downvotes: sql`${posts.downvotes} + 1`,
          upvotes: sql`GREATEST(0, ${posts.upvotes} - 1)`,
        })
        .where(eq(posts.id, postId));
    }

    return NextResponse.json({ success: true, action: "switched", voteType });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
