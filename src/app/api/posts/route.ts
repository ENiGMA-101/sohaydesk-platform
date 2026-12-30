import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { posts, users, auditLogs, notifications } from "@/db/schema";
import { eq, desc, and, or, ilike, sql } from "drizzle-orm";
import { isBangladeshDistrict } from "@/data/bangladesh";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    await ensureDatabase();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category"); // help | forum | achievement | all
    const requestedStatus = searchParams.get("status") || "approved";
    const currentUser = requestedStatus !== "approved" ? await getCurrentUser() : null;
    const status = currentUser?.role === "admin" ? requestedStatus : "approved"; // approved | pending | all
    const paidType = searchParams.get("paid_type"); // paid | unpaid | all
    const search = searchParams.get("q");
    const authorId = searchParams.get("author_id");

    const conditions: any[] = [];

    // Filter by status unless 'all' is explicitly requested by admin
    if (status !== "all") {
      conditions.push(eq(posts.status, status));
    }

    if (category && category !== "all") {
      conditions.push(eq(posts.category, category));
    }

    if (paidType && paidType !== "all") {
      conditions.push(eq(posts.paidType, paidType));
    }

    if (authorId) {
      conditions.push(eq(posts.authorId, authorId));
    }

    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      conditions.push(
        or(
          ilike(posts.title, term),
          ilike(posts.description, term),
          ilike(posts.location, term)
        )
      );
    }

    const query = db
      .select({
        id: posts.id,
        authorId: posts.authorId,
        category: posts.category,
        status: posts.status,
        title: posts.title,
        description: posts.description,
        location: posts.location,
        upvotes: posts.upvotes,
        downvotes: posts.downvotes,
        viewsCount: posts.viewsCount,
        paidType: posts.paidType,
        budget: posts.budget,
        applicationPreference: posts.applicationPreference,
        deadline: posts.deadline,
        requiredSkills: posts.requiredSkills,
        isVerified: posts.isVerified,
        achievementProofUrl: posts.achievementProofUrl,
        mediaUrl: posts.mediaUrl,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        authorName: users.fullName,
        authorAvatar: users.avatarUrl,
        authorUniversity: users.university,
        authorDepartment: users.department,
        authorRole: users.role,
        authorRank: users.rank,
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .orderBy(desc(posts.createdAt));

    let results;
    if (conditions.length > 0) {
      results = await query.where(and(...conditions));
    } else {
      results = await query;
    }

    return NextResponse.json({ posts: results }, {headers:{"Cache-Control":"no-store"}});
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

    const body = await req.json();
    const {
      title,
      description,
      category,
      location,
      paidType,
      budget,
      applicationPreference,
      deadline,
      requiredSkills,
      achievementProofUrl,
      mediaUrl,
    } = body;

    if (!title || !description || !["help","forum","achievement"].includes(category) || (!isBangladeshDistrict(location) && location !== "Online, Bangladesh")) {
      return NextResponse.json({ error: "Title, description, category, and a Bangladesh location are required" }, { status: 400 });
    }

    // According to Section 7: newly submitted posts enter administrator's Pending Approval queue
    // Admins can auto-approve their own posts
    const initialStatus = currentUser.role === "admin" ? "approved" : "pending";

    const inserted = await db
      .insert(posts)
      .values({
        authorId: currentUser.id,
        category,
        status: initialStatus,
        title,
        description,
        location,
        paidType: paidType || "unpaid",
        budget: budget || (paidType === "paid" ? "Negotiable" : "Unpaid / Volunteer"),
        applicationPreference: applicationPreference || "either",
        deadline: deadline || null,
        requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
        isVerified: false,
        achievementProofUrl: achievementProofUrl || null,
        mediaUrl: mediaUrl || null,
      })
      .returning();

    const post = inserted[0];

    // Log audit
    await db.insert(auditLogs).values({
      userId: currentUser.id,
      action: "CREATE_POST",
      details: `User created post "${title}" in category "${category}" with status "${initialStatus}".`,
    });

    // If pending, notify admins
    if (initialStatus === "pending") {
      const admins = await db.select().from(users).where(eq(users.role, "admin"));
      for (const adm of admins) {
        await db.insert(notifications).values({
          userId: adm.id,
          type: "post_approval",
          title: "New Post Pending Approval",
          message: `${currentUser.fullName} submitted a new ${category} post: "${title}". Please review it.`,
          link: "/admin",
        });
      }
    }

    return NextResponse.json({
      success: true,
      post,
      message:
        initialStatus === "pending"
          ? "Post submitted! It is currently in the Pending Approval queue for admin moderation."
          : "Post published successfully!",
    });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
