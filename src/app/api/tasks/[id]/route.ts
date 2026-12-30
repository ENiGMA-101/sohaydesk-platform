import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import {
  tasks,
  posts,
  users,
  taskContributions,
  rewardTransactions,
  notifications,
  auditLogs,
} from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { getCurrentUser, calculateRank } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const { id } = await params;

    const taskResult = await db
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
      .where(eq(tasks.id, id))
      .limit(1);

    if (!taskResult[0]) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const task = taskResult[0];

    // Fetch contributions and participating members
    const contributions = await db
      .select({
        id: taskContributions.id,
        userId: taskContributions.userId,
        rolePerformed: taskContributions.rolePerformed,
        contributionPercentage: taskContributions.contributionPercentage,
        evidenceText: taskContributions.evidenceText,
        evidenceUrl: taskContributions.evidenceUrl,
        verified: taskContributions.verified,
        meritCoins: taskContributions.meritCoins,
        xp: taskContributions.xp,
        userName: users.fullName,
        userAvatar: users.avatarUrl,
        userUniversity: users.university,
        userRank: users.rank,
      })
      .from(taskContributions)
      .leftJoin(users, eq(taskContributions.userId, users.id))
      .where(eq(taskContributions.taskId, id));

    return NextResponse.json({ task, contributions });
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

    const foundTask = await db
      .select({
        task: tasks,
        postAuthorId: posts.authorId,
        postTitle: posts.title,
      })
      .from(tasks)
      .leftJoin(posts, eq(tasks.postId, posts.id))
      .where(eq(tasks.id, id))
      .limit(1);

    if (!foundTask[0]) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const task = foundTask[0].task;
    const postAuthorId = foundTask[0].postAuthorId;
    const postTitle = foundTask[0].postTitle || task.title;

    const body = await req.json();
    const { action, submissionNotes, submissionLinks, revisionNotes, disputeReason, workInstructions } = body;

    // 1. START WORK (Assigned -> In Progress)
    if (action === "start") {
      await db
        .update(tasks)
        .set({ status: "in_progress", updatedAt: new Date() })
        .where(eq(tasks.id, id));

      return NextResponse.json({ success: true, message: "Task marked as In Progress. Happy coding!" });
    }

    // 2. UPDATE INSTRUCTIONS (Post owner can update work instructions)
    if (action === "update_instructions") {
      if (postAuthorId !== currentUser.id && currentUser.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      await db
        .update(tasks)
        .set({ workInstructions, updatedAt: new Date() })
        .where(eq(tasks.id, id));

      return NextResponse.json({ success: true, message: "Work instructions updated." });
    }

    // 3. SUBMIT WORK (In Progress -> Submitted)
    if (action === "submit") {
      if (!submissionNotes && !submissionLinks) {
        return NextResponse.json({ error: "Please provide submission notes or a work demo link" }, { status: 400 });
      }

      await db
        .update(tasks)
        .set({
          status: "submitted",
          submissionNotes: submissionNotes || task.submissionNotes,
          submissionLinks: submissionLinks || task.submissionLinks,
          updatedAt: new Date(),
        })
        .where(eq(tasks.id, id));

      // Notify post owner
      if (postAuthorId) {
        await db.insert(notifications).values({
          userId: postAuthorId,
          type: "task_update",
          title: "Work Submitted for Review",
          message: `The assigned contributor has submitted their work for "${postTitle}". Please review and verify.`,
          link: `/tasks/${id}`,
        });
      }

      return NextResponse.json({ success: true, message: "Work submitted successfully for owner review." });
    }

    // 4. REQUEST REVISION (Owner -> In Progress)
    if (action === "request_revision") {
      if (postAuthorId !== currentUser.id && currentUser.role !== "admin") {
        return NextResponse.json({ error: "Only post owner can request revisions" }, { status: 403 });
      }

      await db
        .update(tasks)
        .set({
          status: "in_progress",
          revisionNotes: revisionNotes || "Please review and refine the deliverables.",
          updatedAt: new Date(),
        })
        .where(eq(tasks.id, id));

      return NextResponse.json({ success: true, message: "Revision requested." });
    }

    // 5. VERIFY AND COMPLETE (Owner or Admin approves completed work -> IDEMPOTENT REWARDS!)
    if (action === "verify_complete") {
      if (postAuthorId !== currentUser.id && currentUser.role !== "admin") {
        return NextResponse.json({ error: "Only the post owner or administrator can verify completion" }, { status: 403 });
      }

      // Check idempotency: if already completed and verified, avoid duplicate rewards
      if (task.status === "completed" && task.verifiedByOwnerAt) {
        return NextResponse.json({ message: "Task is already verified and completed." });
      }

      // Mark task completed
      await db
        .update(tasks)
        .set({
          status: "completed",
          verifiedByOwnerAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(tasks.id, id));

      // Distribute merit coins and XP to contributors
      const contributions = await db.select().from(taskContributions).where(eq(taskContributions.taskId, id));

      for (const contrib of contributions) {
        // Prevent duplicate ledger entry
        const existingTx = await db
          .select()
          .from(rewardTransactions)
          .where(
            and(
              eq(rewardTransactions.userId, contrib.userId),
              eq(rewardTransactions.taskId, id)
            )
          )
          .limit(1);

        if (!existingTx[0]) {
          const coins = contrib.meritCoins || Math.floor(task.meritCoinsRewarded / Math.max(1, contributions.length));
          const xp = contrib.xp || Math.floor(task.xpRewarded / Math.max(1, contributions.length));

          // 1. Insert ledger transaction
          await db.insert(rewardTransactions).values({
            userId: contrib.userId,
            taskId: id,
            amountCoins: coins,
            amountXp: xp,
            reason: `Verified Task Completion: "${postTitle}"`,
            transactionType: "task_completion",
          });

          // 2. Mark contribution verified
          await db
            .update(taskContributions)
            .set({ verified: true })
            .where(eq(taskContributions.id, contrib.id));

          // 3. Update User stats and recalculate rank
          const u = await db.select().from(users).where(eq(users.id, contrib.userId)).limit(1);
          if (u[0]) {
            const newXp = u[0].xp + xp;
            const newCoins = u[0].meritCoins + coins;
            const newRank = calculateRank(newXp);

            await db
              .update(users)
              .set({
                xp: newXp,
                meritCoins: newCoins,
                rank: newRank,
              })
              .where(eq(users.id, contrib.userId));

            // 4. Notify contributor
            await db.insert(notifications).values({
              userId: contrib.userId,
              type: "merit_reward",
              title: `🌟 Task Verified! +${coins} Merit Coins & +${xp} XP`,
              message: `Your work on "${postTitle}" was verified by the project owner. You earned ${coins} Merit Coins and ${xp} XP! New Rank: ${newRank}`,
              link: `/profile`,
            });
          }
        }
      }

      // Log audit
      await db.insert(auditLogs).values({
        userId: currentUser.id,
        action: "VERIFY_TASK_COMPLETION",
        details: `Task ${id} for post "${postTitle}" verified as completed. Merit coins and XP awarded to contributors.`,
      });

      return NextResponse.json({
        success: true,
        message: "Work verified and marked as Completed! Merit coins and XP have been awarded to contributors.",
      });
    }

    // 6. DISPUTE
    if (action === "dispute") {
      await db
        .update(tasks)
        .set({
          status: "disputed",
          disputeReason: disputeReason || "Dispute raised by participant.",
          updatedAt: new Date(),
        })
        .where(eq(tasks.id, id));

      // Notify admins
      const admins = await db.select().from(users).where(eq(users.role, "admin"));
      for (const adm of admins) {
        await db.insert(notifications).values({
          userId: adm.id,
          type: "system",
          title: "New Task Dispute Raised",
          message: `Dispute flagged on task "${postTitle}". Reason: ${disputeReason || "Unspecified"}`,
          link: `/admin`,
        });
      }

      return NextResponse.json({ success: true, message: "Task dispute submitted for admin review." });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
