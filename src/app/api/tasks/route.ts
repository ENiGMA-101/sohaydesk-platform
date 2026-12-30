import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { tasks, posts, users, teams, teamMembers } from "@/db/schema";
import { eq, or, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    await ensureDatabase();
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find all teams where currentUser is a member
    const userTeams = await db
      .select({ teamId: teamMembers.teamId })
      .from(teamMembers)
      .where(eq(teamMembers.userId, currentUser.id));

    const teamIds = userTeams.map((t) => t.teamId);

    // Get all tasks where assignee is currentUser OR one of their teams OR currentUser is the post owner
    const allTasks = await db
      .select({
        id: tasks.id,
        postId: tasks.postId,
        applicationId: tasks.applicationId,
        title: tasks.title,
        description: tasks.description,
        assignedToType: tasks.assignedToType,
        assigneeId: tasks.assigneeId,
        status: tasks.status,
        workInstructions: tasks.workInstructions,
        submissionNotes: tasks.submissionNotes,
        submissionLinks: tasks.submissionLinks,
        revisionNotes: tasks.revisionNotes,
        disputeReason: tasks.disputeReason,
        meritCoinsRewarded: tasks.meritCoinsRewarded,
        xpRewarded: tasks.xpRewarded,
        verifiedByOwnerAt: tasks.verifiedByOwnerAt,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt,
        postTitle: posts.title,
        postAuthorId: posts.authorId,
        postBudget: posts.budget,
        postLocation: posts.location,
        postCategory: posts.category,
      })
      .from(tasks)
      .leftJoin(posts, eq(tasks.postId, posts.id))
      .orderBy(desc(tasks.updatedAt));

    const filteredTasks = allTasks.filter((task) => {
      // User is post owner
      if (task.postAuthorId === currentUser.id) return true;
      // Task assigned individually to user
      if (task.assignedToType === "individual" && task.assigneeId === currentUser.id) return true;
      // Task assigned to a team user belongs to
      if (task.assignedToType === "team" && teamIds.includes(task.assigneeId)) return true;
      // Admin sees all
      if (currentUser.role === "admin") return true;
      return false;
    });

    return NextResponse.json({ tasks: filteredTasks });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
