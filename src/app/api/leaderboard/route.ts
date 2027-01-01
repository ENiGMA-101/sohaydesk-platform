// src/app/api/leaderboard/route.ts
import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { users } from "@/db/schema";
import { desc, notInArray } from "drizzle-orm";

const STAFF_ROLES = ["admin", "super_moderator", "moderator", "staff_associate"];

export async function GET() {
  try {
    await ensureDatabase();
    const topUsers = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        role: users.role,
        avatarUrl: users.avatarUrl,
        headline: users.headline,
        university: users.university,
        department: users.department,
        location: users.location,
        meritCoins: users.meritCoins,
        xp: users.xp,
        rank: users.rank,
      })
      .from(users)
      .where(notInArray(users.role, STAFF_ROLES))
      .orderBy(desc(users.xp), desc(users.meritCoins));

    return NextResponse.json({
      leaderboard: topUsers,
      tiers: [
        { name: "Elite Contributor", minXp: 3000, color: "text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-200" },
        { name: "Advanced Contributor", minXp: 1500, color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200" },
        { name: "Skilled Contributor", minXp: 500, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200" },
        { name: "Contributor", minXp: 100, color: "text-blue-600 bg-blue-50 dark:bg-blue-950/40 border-blue-200" },
        { name: "Newbie", minXp: 0, color: "text-slate-600 bg-slate-50 dark:bg-slate-900 border-slate-200" },
      ],
    });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}