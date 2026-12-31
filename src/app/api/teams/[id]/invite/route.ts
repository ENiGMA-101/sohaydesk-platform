import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { teams, teamMembers, teamInvitations, users, notifications } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const { id: teamId } = await params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { inviteeId, roleOffered } = await req.json();
    if (!inviteeId) {
      return NextResponse.json({ error: "Invitee ID is required" }, { status: 400 });
    }

    const foundTeam = await db.select().from(teams).where(eq(teams.id, teamId)).limit(1);
    const team = foundTeam[0];
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    if (team.leaderId !== currentUser.id && currentUser.role !== "admin") {
      return NextResponse.json({ error: "Only the Team Leader can invite new members" }, { status: 403 });
    }

    // Check if already a member
    const existingMember = await db
      .select()
      .from(teamMembers)
      .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, inviteeId)))
      .limit(1);

    if (existingMember[0]) {
      return NextResponse.json({ error: "User is already a member of this team" }, { status: 400 });
    }

    // Check if invitation already pending
    const existingInvite = await db
      .select()
      .from(teamInvitations)
      .where(
        and(
          eq(teamInvitations.teamId, teamId),
          eq(teamInvitations.inviteeId, inviteeId),
          eq(teamInvitations.status, "pending")
        )
      )
      .limit(1);

    if (existingInvite[0]) {
      return NextResponse.json({ error: "An invitation is already pending for this user" }, { status: 400 });
    }

    const insertedInvite = await db
      .insert(teamInvitations)
      .values({
        teamId,
        inviterId: currentUser.id,
        inviteeId,
        roleOffered: roleOffered || "Team Member",
        status: "pending",
      })
      .returning();

    // Notify invitee
    await db.insert(notifications).values({
      userId: inviteeId,
      type: "team_invitation",
      title: `Invitation to join ${team.name}`,
      message: `${currentUser.fullName} invited you to join "${team.name}" as "${roleOffered || "Team Member"}".`,
      link: `/teams/${teamId}`,
    });

    return NextResponse.json({ success: true, invitation: insertedInvite[0] });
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
    const { id: teamId } = await params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { invitationId, action } = await req.json(); // action: 'accept' | 'reject'
    if (!invitationId || !["accept", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    const foundInvite = await db
      .select()
      .from(teamInvitations)
      .where(and(eq(teamInvitations.id, invitationId), eq(teamInvitations.inviteeId, currentUser.id), eq(teamInvitations.teamId, teamId)))
      .limit(1);

    const invite = foundInvite[0];
    if (!invite || invite.status !== "pending") {
      return NextResponse.json({ error: "Valid pending invitation not found" }, { status: 404 });
    }

    if (action === "accept") {
      await db.update(teamInvitations).set({ status: "accepted" }).where(eq(teamInvitations.id, invitationId));

      await db.insert(teamMembers).values({
        teamId,
        userId: currentUser.id,
        roleTitle: invite.roleOffered,
        isActive: true,
      });

      return NextResponse.json({ success: true, message: "Invitation accepted! You have joined the team." });
    } else {
      await db.update(teamInvitations).set({ status: "rejected" }).where(eq(teamInvitations.id, invitationId));
      return NextResponse.json({ success: true, message: "Invitation declined." });
    }
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
