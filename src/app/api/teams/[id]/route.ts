import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { teams, teamMembers, users, tasks, applications } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const { id } = await params;

    const teamData = await db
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
        leaderEmail: users.email,
        leaderUniversity: users.university,
      })
      .from(teams)
      .leftJoin(users, eq(teams.leaderId, users.id))
      .where(eq(teams.id, id))
      .limit(1);

    if (!teamData[0]) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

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
        meritCoins: users.meritCoins,
        headline: users.headline,
      })
      .from(teamMembers)
      .leftJoin(users, eq(teamMembers.userId, users.id))
      .where(eq(teamMembers.teamId, id));

    // Get team tasks (both ongoing and completed)
    const teamTasks = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        status: tasks.status,
        meritCoinsRewarded: tasks.meritCoinsRewarded,
        xpRewarded: tasks.xpRewarded,
        createdAt: tasks.createdAt,
      })
      .from(tasks)
      .where(eq(tasks.assigneeId, id))
      .orderBy(desc(tasks.createdAt));

    return NextResponse.json({
      team: teamData[0],
      members,
      tasks: teamTasks,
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

    const found = await db.select().from(teams).where(eq(teams.id, id)).limit(1);
    const team = found[0];
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    if (team.leaderId !== currentUser.id && currentUser.role !== "admin") {
      return NextResponse.json({ error: "Only the Team Leader or Admin can edit this team" }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, specialization, availabilityStatus, requiredSkills, maxMembers, logoUrl } = body;

    await db
      .update(teams)
      .set({
        name: name || team.name,
        description: description || team.description,
        specialization: specialization || team.specialization,
        availabilityStatus: availabilityStatus || team.availabilityStatus,
        requiredSkills: requiredSkills || team.requiredSkills,
        maxMembers: maxMembers ? parseInt(maxMembers) : team.maxMembers,
        logoUrl: logoUrl || team.logoUrl,
        updatedAt: new Date(),
      })
      .where(eq(teams.id, id));

    return NextResponse.json({ success: true, message: "Team updated successfully" });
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

    const found = await db.select().from(teams).where(eq(teams.id, id)).limit(1);
    const team = found[0];
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    if (team.leaderId !== currentUser.id && currentUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.delete(teams).where(eq(teams.id, id));
    return NextResponse.json({ success: true, message: "Team deleted" });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
