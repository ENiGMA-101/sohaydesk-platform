import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import {
  users,
  userSkills,
  teamMembers,
  teams,
  taskContributions,
  tasks,
  certificates,
  posts,
} from "@/db/schema";
import { ensureAccessSchema, accessFailure, AccessError } from "@/lib/access-db";
import { eq, desc, and, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { isBangladeshDistrict } from "@/data/bangladesh";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabase();
    const { id } = await params;
    const currentUser = await getCurrentUser();

    const found = await db.select().from(users).where(eq(users.id, id)).limit(1);
    const user = found[0];
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 1. User Skills
    const skills = await db.select().from(userSkills).where(eq(userSkills.userId, id));

    // 2. Team Memberships
    const userTeams = await db
      .select({
        teamId: teams.id,
        teamName: teams.name,
        teamLogo: teams.logoUrl,
        specialization: teams.specialization,
        roleTitle: teamMembers.roleTitle,
        joinedAt: teamMembers.joinedAt,
      })
      .from(teamMembers)
      .leftJoin(teams, eq(teamMembers.teamId, teams.id))
      .where(eq(teamMembers.userId, id));

    // 3. Completed & Ongoing Tasks
    const contributions = await db
      .select({
        taskId: tasks.id,
        taskTitle: tasks.title,
        status: tasks.status,
        rolePerformed: taskContributions.rolePerformed,
        evidenceUrl: taskContributions.evidenceUrl,
        evidenceText: taskContributions.evidenceText,
        meritCoins: taskContributions.meritCoins,
        xp: taskContributions.xp,
        verified: taskContributions.verified,
        completedAt: tasks.verifiedByOwnerAt,
      })
      .from(taskContributions)
      .leftJoin(tasks, eq(taskContributions.taskId, tasks.id))
      .where(eq(taskContributions.userId, id))
      .orderBy(desc(tasks.createdAt));

    const completedTasksCount = contributions.filter((c) => c.verified || c.status === "completed").length;
    const ongoingTasksCount = contributions.filter((c) => c.status === "in_progress" || c.status === "assigned").length;

    // 4. Certificates
    const userCerts = await db
      .select()
      .from(certificates)
      .where(eq(certificates.userId, id))
      .orderBy(desc(certificates.issueDate));

    // 5. User's achievements posts
    const achievements = await db
      .select()
      .from(posts)
      .where(and(eq(posts.authorId, id), eq(posts.category, "achievement"), eq(posts.status, "approved")))
      .orderBy(desc(posts.createdAt));

    // 6. CV Visibility authorization check
    let cvAllowed = false;
    if (user.cvVisibility === "public") cvAllowed = true;
    else if (currentUser && currentUser.id === id) cvAllowed = true;
    else if (currentUser && currentUser.role === "admin") cvAllowed = true;

    // Sanitize user object for client
    const profile = {
      id: user.id,
      fullName: user.fullName,
      email: currentUser?.id === id ? user.email : undefined,
      role: user.role,
      avatarUrl: user.avatarUrl,
      coverUrl: user.coverUrl,
      headline: user.headline,
      bio: user.bio,
      location: user.location,
      university: user.university,
      department: user.department,
      batch: user.batch,
      isStudentVerified: user.isStudentVerified,
      availability: user.availability,
      githubUrl: user.githubUrl,
      linkedinUrl: user.linkedinUrl,
      portfolioUrl: user.portfolioUrl,
      meritCoins: user.meritCoins,
      xp: user.xp,
      rank: user.rank,
      cvVisibility: user.cvVisibility,
      cvUrl: cvAllowed ? user.cvUrl : null,
      createdAt: user.createdAt,
    };

    return NextResponse.json({
      profile,
      skills,
      teams: userTeams,
      contributions,
      completedTasksCount,
      ongoingTasksCount,
      certificates: userCerts,
      achievements,
      isOwnProfile: currentUser ? currentUser.id === id : false,
    });
  } catch (error) {
    if(error instanceof AccessError)return accessFailure(error);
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

    if (currentUser.id !== id && currentUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const {
      fullName,
      headline,
      bio,
      location,
      university,
      department,
      batch,
      availability,
      cvVisibility,
      cvUrl,
      githubUrl,
      linkedinUrl,
      portfolioUrl,
      skillsList,
    } = body;

    if (location !== undefined && !isBangladeshDistrict(location)) {
      return NextResponse.json({error:"Select a Bangladesh district."},{status:400});
    }
    await ensureAccessSchema();
    await db.transaction(async tx => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(208602619,902623)`);
    const previous = await tx.select({fullName:users.fullName, university:users.university, department:users.department,batch:users.batch}).from(users).where(eq(users.id,id)).limit(1);
    if (!previous[0]) throw new AccessError("User not found",404);
    const changedAffiliation = (university !== undefined && university !== previous[0].university) ||
      (department !== undefined && department !== previous[0].department) ||
      (batch !== undefined && batch !== previous[0].batch);
    const nameChanged = fullName!==undefined && fullName!==previous[0].fullName;
    if(nameChanged||changedAffiliation){
      const lock=await tx.execute(sql`SELECT 1 FROM account_access WHERE user_id=${id} AND verified_at IS NOT NULL UNION ALL SELECT 1 FROM role_requests WHERE user_id=${id} AND status='pending' AND expires_at>now() LIMIT 1`);
      if(lock.rows.length)throw new AccessError("Identity-linked name and affiliation cannot be edited while verified or under review. Submit a new role application to update the institution; contact the administrator for legal name corrections.",409);
    }
    await tx
      .update(users)
      .set({
        fullName: fullName || undefined,
        headline: headline !== undefined ? headline : undefined,
        bio: bio !== undefined ? bio : undefined,
        location: location !== undefined ? location : undefined,
        university: university !== undefined ? university : undefined,
        isStudentVerified: changedAffiliation ? false : undefined,
        department: department !== undefined ? department : undefined,
        batch: batch !== undefined ? batch : undefined,
        availability: availability || undefined,
        cvVisibility: cvVisibility || undefined,
        cvUrl: cvUrl !== undefined ? cvUrl : undefined,
        githubUrl: githubUrl !== undefined ? githubUrl : undefined,
        linkedinUrl: linkedinUrl !== undefined ? linkedinUrl : undefined,
        portfolioUrl: portfolioUrl !== undefined ? portfolioUrl : undefined,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));

    // Update skills if provided
    if (Array.isArray(skillsList)) {
      await tx.delete(userSkills).where(eq(userSkills.userId, id));
      for (const sk of skillsList) {
        if (sk && sk.trim()) {
          await tx.insert(userSkills).values({
            userId: id,
            skillName: sk.trim(),
            proficiencyLevel: "self_reported",
          });
        }
      }
    }

    });
    return NextResponse.json({ success: true, message: "Profile updated successfully!" });
  } catch (error) {
    if(error instanceof AccessError)return accessFailure(error);
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
