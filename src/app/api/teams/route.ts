import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { teams, teamMembers, users } from "@/db/schema";
import { eq, desc, ilike, or } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    await ensureDatabase();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("q");
    const specialization = searchParams.get("specialization");
    const availability = searchParams.get("availability");

    let query = db
      .select({
        id: teams.id,
        name: teams.name,
        logoUrl: teams.logoUrl,
        description: teams.description,
        specialization: teams.specialization,
        requiredSkills: teams.requiredSkills,
        maxMembers: teams.maxMembers,
        availabilityStatus: teams.availabilityStatus,
        reputationScore: teams.reputationScore,
        createdAt: teams.createdAt,
        leaderId: teams.leaderId,
        leaderName: users.fullName,
        leaderAvatar: users.avatarUrl,
        leaderUniversity: users.university,
      })
      .from(teams)
      .leftJoin(users, eq(teams.leaderId, users.id))
      .orderBy(desc(teams.reputationScore));

    let teamList = await query;

    if (search && search.trim()) {
      const term = search.toLowerCase();
      teamList = teamList.filter(
        (t) =>
          t.name.toLowerCase().includes(term) ||
          t.description.toLowerCase().includes(term) ||
          t.specialization.toLowerCase().includes(term)
      );
    }

    if (availability && availability !== "all") {
      teamList = teamList.filter((t) => t.availabilityStatus === availability);
    }

    // Attach members to each team
    const teamsWithMembers = await Promise.all(
      teamList.map(async (team) => {
        const members = await db
          .select({
            id: teamMembers.id,
            userId: teamMembers.userId,
            roleTitle: teamMembers.roleTitle,
            joinedAt: teamMembers.joinedAt,
            fullName: users.fullName,
            avatarUrl: users.avatarUrl,
            university: users.university,
            department: users.department,
            rank: users.rank,
          })
          .from(teamMembers)
          .leftJoin(users, eq(teamMembers.userId, users.id))
          .where(eq(teamMembers.teamId, team.id));

        return {
          ...team,
          members,
          memberCount: members.length,
        };
      })
    );

    return NextResponse.json({ teams: teamsWithMembers }, {headers:{"Cache-Control":"no-store"}});
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    await ensureDatabase();
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const { name, description, specialization, requiredSkills, maxMembers, logoUrl } = await req.json();

    if (!name || !description || !specialization) {
      return NextResponse.json({ error: "Team name, description, and specialization are required" }, { status: 400 });
    }

    const insertedTeam = await db
      .insert(teams)
      .values({
        leaderId: currentUser.id,
        name,
        description,
        specialization,
        requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
        maxMembers: maxMembers ? parseInt(maxMembers) : 6,
        logoUrl: logoUrl || null,
        availabilityStatus: "open",
        reputationScore: 0,
      })
      .returning();

    const newTeam = insertedTeam[0];

    // Creator becomes Team Leader and first member
    await db.insert(teamMembers).values({
      teamId: newTeam.id,
      userId: currentUser.id,
      roleTitle: "Team Leader",
      isActive: true,
    });

    return NextResponse.json({ success: true, team: newTeam });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
