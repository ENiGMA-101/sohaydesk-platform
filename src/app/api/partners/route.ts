import { NextResponse } from "next/server";
import { db } from "@/db";
import { collaborationPartners } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const partners = await db
      .select()
      .from(collaborationPartners)
      .where(eq(collaborationPartners.isActive, true))
      .orderBy(desc(collaborationPartners.createdAt));

    return NextResponse.json({ partners });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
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
        logoUrl: logoUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150&auto=format&fit=crop&q=80",
        isActive: true,
      })
      .returning();

    return NextResponse.json({ success: true, partner: inserted[0] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
