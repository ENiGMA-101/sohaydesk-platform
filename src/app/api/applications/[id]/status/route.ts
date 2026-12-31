import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { applications, posts, tasks, users, notifications, auditLogs, taskContributions } from "@/db/schema";
import { eq, and, ne } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const { id: applicationId } = await params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { action, workInstructions } = await req.json(); // action: 'accept' | 'reject'
    if (!action || !["accept", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const foundApp = await db.select().from(applications).where(eq(applications.id, applicationId)).limit(1);
    const app = foundApp[0];
    if (!app) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // Verify current user is the post owner
    const foundPost = await db.select().from(posts).where(eq(posts.id, app.postId)).limit(1);
    const post = foundPost[0];
    if (!post) {
      return NextResponse.json({ error: "Associated post not found" }, { status: 404 });
    }

    if (post.authorId !== currentUser.id && currentUser.role !== "admin") {
      return NextResponse.json({ error: "Only the post owner or administrator can select applicants" }, { status: 403 });
    }

    if (app.status !== "pending") {
      return NextResponse.json({ error: "This application has already been decided" }, { status: 409 });
    }

    if (action === "reject") {
      await db.update(applications).set({ status: "rejected" }).where(and(eq(applications.id, applicationId), eq(applications.status, "pending")));

      await db.insert(notifications).values({
        userId: app.submittedByUserId,
        type: "application_status",
        title: "Application Status Update",
        message: `Your application for "${post.title}" was not selected. Keep exploring open opportunities!`,
        link: `/my-applications`,
      });

      return NextResponse.json({ success: true, message: "Application rejected." });
    }

    if (post.category !== "help" || post.status !== "approved") {
      return NextResponse.json({ error: "Applicants can be selected only for an approved help request" }, { status: 409 });
    }

    // ACCEPT: one transaction, serialized per post by locking its row.
    const task = await db.transaction(async (tx) => {
      await tx.select({ id: posts.id }).from(posts).where(eq(posts.id, app.postId)).for("update");
      const [fresh] = await tx.select({ status: applications.status }).from(applications).where(eq(applications.id, applicationId));
      const [existingTask] = await tx.select({ id: tasks.id }).from(tasks).where(and(eq(tasks.postId, app.postId), ne(tasks.status, "cancelled"))).limit(1);
      if (fresh?.status !== "pending" || existingTask) return null;

      // 1. Mark this application as accepted
      await tx.update(applications).set({ status: "accepted" }).where(eq(applications.id, applicationId));

      // 2. Mark other pending applications for this post as rejected
      await tx
        .update(applications)
        .set({ status: "rejected" })
        .where(and(eq(applications.postId, app.postId), ne(applications.id, applicationId), eq(applications.status, "pending")));

      // 3. Create Task
      const insertedTask = await tx
        .insert(tasks)
        .values({
          postId: app.postId,
          applicationId: app.id,
          title: post.title,
          description: post.description,
          assignedToType: app.applicantType,
          assigneeId: app.applicantId,
          status: "assigned",
          workInstructions: workInstructions || "Please review project requirements and coordinate with post owner.",
          meritCoinsRewarded: post.paidType === "paid" ? 120 : 150,
          xpRewarded: post.paidType === "paid" ? 250 : 300,
        })
        .returning();

      const task = insertedTask[0];

      // 4. Create initial task contributions records for participants snapshot
      if (app.participantsSnapshot && Array.isArray(app.participantsSnapshot)) {
        const perPersonCoins = Math.floor(task.meritCoinsRewarded / Math.max(1, app.participantsSnapshot.length));
        const perPersonXp = Math.floor(task.xpRewarded / Math.max(1, app.participantsSnapshot.length));

        for (const p of app.participantsSnapshot) {
          if (p.userId) {
            await tx.insert(taskContributions).values({
              taskId: task.id,
              userId: p.userId,
              rolePerformed: p.roleTitle || "Participant",
              contributionPercentage: Math.floor(100 / app.participantsSnapshot.length),
              meritCoins: perPersonCoins,
              xp: perPersonXp,
            });
          }
        }
      }

      return task;
    });
    if (!task) {
      return NextResponse.json({ error: "A contributor has already been selected for this request" }, { status: 409 });
    }

    // 5. Notify applicant
    await db.insert(notifications).values({
      userId: app.submittedByUserId,
      type: "application_status",
      title: "🎉 Application Accepted! Work Ready to Begin",
      message: `${currentUser.fullName} accepted your proposal for "${post.title}". The task has been initialized in your Tasks dashboard.`,
      link: `/tasks`,
    });

    // 6. Audit log
    await db.insert(auditLogs).values({
      userId: currentUser.id,
      action: "ACCEPT_WORK_APPLICATION",
      details: `Owner accepted application ${app.id} (${app.applicantType}) for post "${post.title}". Task ${task.id} initialized.`,
    });

    return NextResponse.json({
      success: true,
      message: "Applicant accepted! Project task initialized successfully.",
      taskId: task.id,
    });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
