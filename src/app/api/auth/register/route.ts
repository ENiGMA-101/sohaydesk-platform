import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { createToken, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password, fullName, role, university, department, batch, location } = await req.json();

    if (!email || !password || !fullName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Never allow public registration to grant admin access
    let assignedRole = role || "general_user";
    if (assignedRole === "admin") {
      assignedRole = "general_user";
    }

    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).limit(1);
    if (existing[0]) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const inserted = await db
      .insert(users)
      .values({
        email: email.toLowerCase().trim(),
        passwordHash,
        fullName,
        role: assignedRole,
        university: assignedRole === "university_student" ? university : null,
        department: assignedRole === "university_student" ? department : null,
        batch: assignedRole === "university_student" ? batch : null,
        location: location || "Dhaka, Bangladesh",
        availability: "available_for_work",
        rank: "Newbie",
        meritCoins: 25, // welcome bonus
        xp: 25,
      })
      .returning();

    const newUser = inserted[0];
    const sessionUser = {
      id: newUser.id,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role as any,
      university: newUser.university,
      department: newUser.department,
      rank: newUser.rank,
      meritCoins: newUser.meritCoins,
      xp: newUser.xp,
      avatarUrl: newUser.avatarUrl,
    };

    const token = createToken(sessionUser);
    await setSessionCookie(token);

    return NextResponse.json({ success: true, user: sessionUser });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
