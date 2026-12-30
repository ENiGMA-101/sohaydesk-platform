import { NextResponse } from "next/server";
import { db } from "@/db";
import { skillPrograms, certificates, users, notifications } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");

    let programs = await db.select().from(skillPrograms).orderBy(desc(skillPrograms.createdAt));

    if (category && category !== "all") {
      programs = programs.filter((p) => p.category === category);
    }

    const currentUser = await getCurrentUser();
    let myCertificates: any[] = [];

    if (currentUser) {
      myCertificates = await db
        .select()
        .from(certificates)
        .where(eq(certificates.userId, currentUser.id))
        .orderBy(desc(certificates.issueDate));
    }

    return NextResponse.json({ programs, myCertificates });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Please log in to claim a certificate" }, { status: 401 });
    }

    const { programId } = await req.json();
    if (!programId) {
      return NextResponse.json({ error: "Program ID required" }, { status: 400 });
    }

    const found = await db.select().from(skillPrograms).where(eq(skillPrograms.id, programId)).limit(1);
    const program = found[0];
    if (!program) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const code = `SHD-2026-${currentUser.fullName.slice(0, 3).toUpperCase()}-${randomSuffix}`;

    const insertedCert = await db
      .insert(certificates)
      .values({
        userId: currentUser.id,
        programId,
        certificateCode: code,
        title: program.title,
        provider: program.provider,
        issueDate: "March 2026",
        isVerified: true,
        certificateUrl: `https://sohaydesk.org/verify/${code}`,
      })
      .returning();

    await db.insert(notifications).values({
      userId: currentUser.id,
      type: "merit_reward",
      title: "New Verified Certificate Added to Profile!",
      message: `You earned the "${program.title}" credential from ${program.provider}. Code: ${code}`,
      link: `/profile`,
    });

    return NextResponse.json({
      success: true,
      certificate: insertedCert[0],
      message: `Congratulations! Verified certificate ${code} has been issued and linked to your professional profile.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
