import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  users,
  posts,
  teams,
  tasks,
  events,
  eventEnrollments,
  reports,
  auditLogs,
  rewardTransactions,
  notifications,
} from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser, calculateRank } from "@/lib/auth";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
    }

    const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
    const allPosts = await db.select().from(posts).orderBy(desc(posts.createdAt));
    const allTeams = await db.select().from(teams).orderBy(desc(teams.createdAt));
    const allTasks = await db.select().from(tasks).orderBy(desc(tasks.createdAt));
    const allEvents = await db.select().from(events);
    const allEnrollments = await db.select().from(eventEnrollments);
    const allReports = await db.select().from(reports).orderBy(desc(reports.createdAt));
    const allLogs = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(30);

    const pendingPosts = allPosts.filter((p) => p.status === "pending");
    const disputedTasks = allTasks.filter((t) => t.status === "disputed");
    const completedTasks = allTasks.filter((t) => t.status === "completed");
    const openHelpRequests = allPosts.filter((p) => p.category === "help" && p.status === "approved");

    const analytics = {
      totalUsers: allUsers.length,
      activeUsers: allUsers.length,
      totalTeams: allTeams.length,
      pendingPostsCount: pendingPosts.length,
      openHelpRequestsCount: openHelpRequests.length,
      completedTasksCount: completedTasks.length,
      disputedTasksCount: disputedTasks.length,
      totalEvents: allEvents.length,
      totalEnrollments: allEnrollments.length,
      reportsCount: allReports.length,
    };

    return NextResponse.json({
      analytics,
      pendingPosts,
      disputedTasks,
      recentUsers: allUsers.slice(0, 15),
      reports: allReports,
      auditLogs: allLogs,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
    }

    const body = await req.json();
    const { action, userId, amountCoins, amountXp, reason, targetStudentId, verifyStudent } = body;

    // 1. Manual Admin Award of Merit Coins or XP
    if (action === "award_points") {
      if (!userId || (!amountCoins && !amountXp)) {
        return NextResponse.json({ error: "User ID and point amount required" }, { status: 400 });
      }

      const foundUser = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      const user = foundUser[0];
      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const coins = parseInt(amountCoins) || 0;
      const xp = parseInt(amountXp) || 0;
      const newXp = user.xp + xp;
      const newCoins = user.meritCoins + coins;
      const newRank = calculateRank(newXp);

      await db
        .update(users)
        .set({
          xp: newXp,
          meritCoins: newCoins,
          rank: newRank,
        })
        .where(eq(users.id, userId));

      await db.insert(rewardTransactions).values({
        userId,
        amountCoins: coins,
        amountXp: xp,
        reason: reason || "Administrative Recognition Award",
        transactionType: "admin_award",
      });

      await db.insert(notifications).values({
        userId,
        type: "merit_reward",
        title: `🏆 Administrator Merit Award (+${coins} Coins, +${xp} XP)`,
        message: `An administrator awarded you ${coins} Merit Coins and ${xp} XP for: "${reason || "Community Excellence"}".`,
        link: `/profile`,
      });

      await db.insert(auditLogs).values({
        userId: currentUser.id,
        action: "ADMIN_AWARD_POINTS",
        details: `Awarded ${coins} coins and ${xp} XP to ${user.fullName} (${user.email}).`,
      });

      return NextResponse.json({
        success: true,
        message: `Awarded ${coins} Merit Coins and ${xp} XP to ${user.fullName}.`,
      });
    }

    // 2. Student Verification
    if (action === "verify_student") {
      await db
        .update(users)
        .set({ isStudentVerified: verifyStudent ?? true })
        .where(eq(users.id, targetStudentId));

      return NextResponse.json({ success: true, message: "Student verification status updated." });
    }

    return NextResponse.json({ error: "Invalid admin action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
