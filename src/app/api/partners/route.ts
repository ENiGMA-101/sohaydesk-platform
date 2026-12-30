import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { collaborationPartners } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    await ensureDatabase();
    const partners = await db
      .select()
      .from(collaborationPartners)
      .where(eq(collaborationPartners.isActive, true))
      .orderBy(desc(collaborationPartners.createdAt));

    return NextResponse.json({ partners });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    await ensureDatabase();
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { name, description, websiteUrl, facebookUrl, category, logoUrl } = await req.json();

    if (!name || !description || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const inserted = await db
      .insert(collaborationPartners)
      .values({
        name,
        description,
        websiteUrl,
        facebookUrl,
        category,
        logoUrl: logoUrl || null,
        isActive: true,
      })
      .returning();

    return NextResponse.json({ success: true, partner: inserted[0] });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
