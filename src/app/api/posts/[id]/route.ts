import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { posts, users, applications, forumAnswers, auditLogs, notifications } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const { id } = await params;

    const result = await db
      .select({
        id: posts.id,
        authorId: posts.authorId,
        category: posts.category,
        status: posts.status,
        title: posts.title,
        description: posts.description,
        location: posts.location,
        upvotes: posts.upvotes,
        downvotes: posts.downvotes,
        viewsCount: posts.viewsCount,
        paidType: posts.paidType,
        budget: posts.budget,
        applicationPreference: posts.applicationPreference,
        deadline: posts.deadline,
        requiredSkills: posts.requiredSkills,
        isVerified: posts.isVerified,
        achievementProofUrl: posts.achievementProofUrl,
        mediaUrl: posts.mediaUrl,
        adminNotes: posts.adminNotes,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        authorName: users.fullName,
        authorAvatar: users.avatarUrl,
        authorUniversity: users.university,
        authorDepartment: users.department,
        authorRole: users.role,
        authorRank: users.rank,
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .where(eq(posts.id, id))
      .limit(1);

    if (!result[0]) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const viewer = await getCurrentUser();
    const canManage = viewer?.id === result[0].authorId || viewer?.role === "admin";
    if (result[0].status !== "approved" && !canManage) {
      return NextResponse.json({error:"Post not found"},{status:404});
    }
    if (!canManage) result[0].adminNotes = null;

    // Increment view count
    await db
      .update(posts)
      .set({ viewsCount: sql`${posts.viewsCount} + 1` })
      .where(eq(posts.id, id));

    // Get applications count if help post
    let applicationsList: any[] = [];
    if (result[0].category === "help") {
      applicationsList = await db
        .select()
        .from(applications)
        .where(eq(applications.postId, id));
    }

    // Get forum answers if forum post
    let answersList: any[] = [];
    if (result[0].category === "forum") {
      answersList = await db
        .select({
          id: forumAnswers.id,
          content: forumAnswers.content,
          isAcceptedSolution: forumAnswers.isAcceptedSolution,
          upvotes: forumAnswers.upvotes,
          createdAt: forumAnswers.createdAt,
          authorName: users.fullName,
          authorAvatar: users.avatarUrl,
          authorRank: users.rank,
          authorUniversity: users.university,
          authorRole: users.role,
        })
        .from(forumAnswers)
        .leftJoin(users, eq(forumAnswers.authorId, users.id))
        .where(eq(forumAnswers.postId, id));
    }

    return NextResponse.json({
      post: result[0],
      applicationsCount: applicationsList.length,
      applications: canManage ? applicationsList : [],
      answers: answersList,
    });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const { id } = await params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const found = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    const post = found[0];
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const body = await req.json();
    const { status, adminNotes, title, description, budget, isVerified } = body;

    // Admin moderation action
    if (status && currentUser.role === "admin") {
      await db
        .update(posts)
        .set({
          status,
          adminNotes: adminNotes || post.adminNotes,
          isVerified: isVerified !== undefined ? isVerified : post.isVerified,
          updatedAt: new Date(),
        })
        .where(eq(posts.id, id));

      // Notify post author of moderation outcome
      await db.insert(notifications).values({
        userId: post.authorId,
        type: "post_approval",
        title: `Post Status Updated: ${status.toUpperCase()}`,
        message: `Your post "${post.title}" status has been updated to "${status}". ${
          adminNotes ? `Moderator note: ${adminNotes}` : ""
        }`,
        link: `/help-requests`,
      });

      await db.insert(auditLogs).values({
        userId: currentUser.id,
        action: `MODERATE_POST_${status.toUpperCase()}`,
        details: `Admin changed post "${post.title}" status to "${status}".`,
      });

      return NextResponse.json({ success: true, message: `Post status updated to ${status}` });
    }

    // Author editing their post
    if (post.authorId === currentUser.id || currentUser.role === "admin") {
      // Material changes reset approved posts to pending for review unless edited by admin
      const newStatus = currentUser.role === "admin" ? post.status : "pending";

      await db
        .update(posts)
        .set({
          title: title || post.title,
          description: description || post.description,
          budget: budget || post.budget,
          status: newStatus,
          updatedAt: new Date(),
        })
        .where(eq(posts.id, id));

      return NextResponse.json({
        success: true,
        message:
          newStatus === "pending"
            ? "Post updated and resubmitted for admin review."
            : "Post updated successfully.",
      });
    }

    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const { id } = await params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const found = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    const post = found[0];
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (post.authorId !== currentUser.id && currentUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.delete(posts).where(eq(posts.id, id));
    return NextResponse.json({ success: true, message: "Post deleted" });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
