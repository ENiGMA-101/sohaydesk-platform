// src/app/api/users/route.ts
import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { users, userSkills } from "@/db/schema";
import { desc, eq, notInArray } from "drizzle-orm";

const STAFF_ROLES = ["admin", "super_moderator", "moderator", "staff_associate"];

export async function GET(req: Request) {
  try {
    await ensureDatabase();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("q");
    const university = searchParams.get("university");
    const department = searchParams.get("department");
    const availability = searchParams.get("availability");
    const role = searchParams.get("role");

    let allUsers = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        role: users.role,
        avatarUrl: users.avatarUrl,
        headline: users.headline,
        bio: users.bio,
        location: users.location,
        university: users.university,
        department: users.department,
        batch: users.batch,
        availability: users.availability,
        meritCoins: users.meritCoins,
        xp: users.xp,
        rank: users.rank,
        githubUrl: users.githubUrl,
        linkedinUrl: users.linkedinUrl,
        cvVisibility: users.cvVisibility,
      })
      .from(users)
      .where(notInArray(users.role, STAFF_ROLES)) // Exclude staff globally from public lists
      .orderBy(desc(users.xp));

    if (search && search.trim()) {
      const term = search.toLowerCase();
      allUsers = allUsers.filter(
        (u) =>
          u.fullName.toLowerCase().includes(term) ||
          (u.headline && u.headline.toLowerCase().includes(term)) ||
          (u.university && u.university.toLowerCase().includes(term)) ||
          (u.department && u.department.toLowerCase().includes(term)) ||
          (u.location && u.location.toLowerCase().includes(term))
      );
    }

    if (university && university !== "all") {
      allUsers = allUsers.filter((u) => u.university && u.university.toLowerCase().includes(university.toLowerCase()));
    }

    if (department && department !== "all") {
      allUsers = allUsers.filter((u) => u.department && u.department.toLowerCase().includes(department.toLowerCase()));
    }

    if (availability && availability !== "all") {
      allUsers = allUsers.filter((u) => u.availability === availability);
    }

    if (role && role !== "all") {
      allUsers = allUsers.filter((u) => u.role === role);
    }

    const usersWithSkills = await Promise.all(
      allUsers.map(async (u) => {
        const skills = await db
          .select({ skillName: userSkills.skillName, proficiencyLevel: userSkills.proficiencyLevel })
          .from(userSkills)
          .where(eq(userSkills.userId, u.id))
          .orderBy(desc(userSkills.createdAt));
        return { ...u, skills: skills.slice(0, 5) };
      })
    );

    return NextResponse.json({ users: usersWithSkills }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}