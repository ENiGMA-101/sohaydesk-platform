import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { applications, posts, users, teams, teamMembers, notifications, tasks } from "@/db/schema";
import { eq, desc, and, ne } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    await ensureDatabase();
    const { searchParams } = new URL(req.url);
    const postId = searchParams.get("post_id");
    const myApplications = searchParams.get("my") === "true";

    const currentUser = await getCurrentUser();

    if (postId) {
      // Only the post owner or an administrator may review applications.
      if (!currentUser) return NextResponse.json({error:"Unauthorized"}, {status:401});
      const [post] = await db.select({authorId:posts.authorId}).from(posts).where(eq(posts.id,postId)).limit(1);
      if (!post) return NextResponse.json({error:"Post not found"}, {status:404});
      if (post.authorId !== currentUser.id && currentUser.role !== "admin") return NextResponse.json({error:"Forbidden"},{status:403});
      const apps = await db
        .select({
          id: applications.id,
          postId: applications.postId,
          applicantType: applications.applicantType,
          applicantId: applications.applicantId,
          submittedByUserId: applications.submittedByUserId,
          proposal: applications.proposal,
          estimatedDuration: applications.estimatedDuration,
          proposedPrice: applications.proposedPrice,
          cvAuthorized: applications.cvAuthorized,
          status: applications.status,
          participantsSnapshot: applications.participantsSnapshot,
          createdAt: applications.createdAt,
          submitterName: users.fullName,
          submitterEmail: users.email,
          submitterAvatar: users.avatarUrl,
          submitterUniversity: users.university,
          submitterRank: users.rank,
          submitterMeritCoins: users.meritCoins,
          submitterCvUrl: users.cvUrl,
          cvVisibility: users.cvVisibility,
        })
        .from(applications)
        .leftJoin(users, eq(applications.submittedByUserId, users.id))
        .where(eq(applications.postId, postId))
        .orderBy(desc(applications.createdAt));

      // For team applicants, also fetch team info
      const appsWithTeamData = await Promise.all(
        apps.map(async (record) => {
          const {cvVisibility, ...app} = record;
          if (!app.cvAuthorized || cvVisibility === "private") app.submitterCvUrl = null;
          if (app.applicantType === "team") {
            const team = await db.select().from(teams).where(eq(teams.id, app.applicantId)).limit(1);
            return {
              ...app,
              team: team[0] || null,
            };
          }
          return {
            ...app,
            team: null,
          };
        })
      );

      return NextResponse.json({ applications: appsWithTeamData });
    }

    if (myApplications && currentUser) {
      // Applications submitted by current user
      const apps = await db
        .select({
          id: applications.id,
          postId: applications.postId,
          applicantType: applications.applicantType,
          applicantId: applications.applicantId,
          proposal: applications.proposal,
          estimatedDuration: applications.estimatedDuration,
          proposedPrice: applications.proposedPrice,
          status: applications.status,
          createdAt: applications.createdAt,
          postTitle: posts.title,
          postBudget: posts.budget,
          postLocation: posts.location,
          postCategory: posts.category,
        })
        .from(applications)
        .leftJoin(posts, eq(applications.postId, posts.id))
        .where(eq(applications.submittedByUserId, currentUser.id))
        .orderBy(desc(applications.createdAt));

      return NextResponse.json({ applications: apps });
    }

    return NextResponse.json({ applications: [] });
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
      return NextResponse.json({ error: "Please log in to apply" }, { status: 401 });
    }

    const body = await req.json();
    const {
      postId,
      applicantType, // 'individual' | 'team'
      teamId,
      proposal,
      estimatedDuration,
      proposedPrice,
      cvAuthorized,
      selectedMemberIds,
    } = body;

    if (!postId || !applicantType || !proposal || !estimatedDuration) {
      return NextResponse.json({ error: "Missing required application details" }, { status: 400 });
    }

    // Verify post is open help request
    const foundPost = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
    const post = foundPost[0];
    if (!post) {
      return NextResponse.json({ error: "Help post not found" }, { status: 404 });
    }

    if (post.category !== "help" || post.status !== "approved") {
      return NextResponse.json({ error: "This request is not open for applications" }, { status: 409 });
    }
    if (applicantType !== "individual" && applicantType !== "team") {
      return NextResponse.json({ error: "Invalid applicant type" }, { status: 400 });
    }
    const [assigned] = await db.select({ id: tasks.id }).from(tasks).where(and(eq(tasks.postId, postId), ne(tasks.status, "cancelled"))).limit(1);
    if (assigned) {
      return NextResponse.json({ error: "A contributor has already been selected" }, { status: 409 });
    }

    if (post.authorId === currentUser.id) {
      return NextResponse.json({ error: "You cannot apply to your own help request" }, { status: 400 });
    }

    let applicantId = currentUser.id;
    let participantsSnapshot: any[] = [];

    if (applicantType === "team") {
      if (!teamId) {
        return NextResponse.json({ error: "Team ID is required for team applications" }, { status: 400 });
      }

      const foundTeam = await db.select().from(teams).where(eq(teams.id, teamId)).limit(1);
      const team = foundTeam[0];
      if (!team) {
        return NextResponse.json({ error: "Team not found" }, { status: 404 });
      }

      // Check if leader
      if (team.leaderId !== currentUser.id) {
        return NextResponse.json({ error: "Only the Team Leader can submit team applications" }, { status: 403 });
      }

      applicantId = teamId;

      // Create snapshot of members at application time
      const members = await db
        .select({
          userId: users.id,
          fullName: users.fullName,
          university: users.university,
          department: users.department,
          rank: users.rank,
          avatarUrl: users.avatarUrl,
          roleTitle: teamMembers.roleTitle,
        })
        .from(teamMembers)
        .leftJoin(users, eq(teamMembers.userId, users.id))
        .where(eq(teamMembers.teamId, teamId));

      participantsSnapshot = members.filter((m) =>
        selectedMemberIds && Array.isArray(selectedMemberIds) && selectedMemberIds.length > 0
          ? selectedMemberIds.includes(m.userId)
          : true
      );
      if (members.some((m) => m.userId === post.authorId)) {
        return NextResponse.json({ error: "A team that includes the post owner cannot apply" }, { status: 400 });
      }
    } else {
      // Individual snapshot
      participantsSnapshot = [
        {
          userId: currentUser.id,
          fullName: currentUser.fullName,
          university: currentUser.university,
          department: currentUser.department,
          rank: currentUser.rank,
          roleTitle: "Individual Contributor",
        },
      ];
    }

    const [duplicate] = await db.select({ id: applications.id }).from(applications)
      .where(and(eq(applications.postId, postId), eq(applications.applicantId, applicantId), eq(applications.status, "pending"))).limit(1);
    if (duplicate) {
      return NextResponse.json({ error: "You already have a pending application for this request" }, { status: 409 });
    }

    const inserted = await db
      .insert(applications)
      .values({
        postId,
        applicantType,
        applicantId,
        submittedByUserId: currentUser.id,
        proposal,
        estimatedDuration,
        proposedPrice: proposedPrice || (post.paidType === "paid" ? post.budget : "Volunteer"),
        cvAuthorized: cvAuthorized === true,
        status: "pending",
        participantsSnapshot,
      })
      .returning();

    const application = inserted[0];

    // Automatic Notification & Simulated Email to Post Owner (Section 10)
    await db.insert(notifications).values({
      userId: post.authorId,
      type: "new_application",
      title: `New ${applicantType === "team" ? "Team" : "Individual"} Application Received!`,
      message: `${currentUser.fullName} (${applicantType === "team" ? "on behalf of Team" : "Individual"}) applied for "${post.title}". Review their proposal and profiles.`,
      link: `/help-requests`,
    });

    return NextResponse.json({
      success: true,
      application,
      message: "Application submitted successfully! The post owner has been notified.",
    });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
