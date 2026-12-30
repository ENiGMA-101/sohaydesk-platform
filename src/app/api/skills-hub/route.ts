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

export async function POST() {
  return NextResponse.json({error:"Certificates cannot be self-issued. Complete the provider's assessment and use its official verification process."},{status:403});
}
