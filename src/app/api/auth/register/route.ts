import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isBangladeshDistrict } from "@/data/bangladesh";
import { ensureAccessSchema } from "@/lib/access-db";
import { sql } from "drizzle-orm";
import { strongPassword } from "@/lib/password";
import bcrypt from "bcryptjs";
import { jwtSecret, createToken, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    jwtSecret();
    await ensureDatabase();
    const { email, password, fullName, role, university, department, batch, location } = await req.json();

    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        !strongPassword(password) ||
        typeof fullName !== "string" || !fullName.trim() || !isBangladeshDistrict(location)) {
      return NextResponse.json({ error: "Enter a valid email, name, strong password (12+ characters, at least 3 character types, max 72 bytes), and Bangladesh district." }, { status: 400 });
    }
    const allowedRoles = ["general_user","university_student","professional"];
    const assignedRole = allowedRoles.includes(role) ? role : "general_user";
    if (assignedRole === "university_student" && (typeof university !== "string" || !university.trim())) {
      return NextResponse.json({error:"University is required for student accounts."},{status:400});
    }
    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).limit(1);
    if (existing[0]) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await ensureAccessSchema();
    const inserted = await db.transaction(async tx=>{
      const rows = await tx
      .insert(users)
      .values({
        email: email.toLowerCase().trim(),
        passwordHash,
        fullName: fullName.trim(),
        role: assignedRole,
        isEmailVerified: false,
        isStudentVerified: false,
        university: assignedRole === "university_student" ? university : null,
        department: assignedRole === "university_student" ? department : null,
        batch: assignedRole === "university_student" ? batch : null,
        location,
        availability: "unavailable",
        rank: "Newbie",
        meritCoins: 0,
        xp: 0,
      })
      .returning();
      await tx.execute(sql`INSERT INTO public.account_access(user_id,signup_role) VALUES(${rows[0].id},${assignedRole})`);
      return rows;
    });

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
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
