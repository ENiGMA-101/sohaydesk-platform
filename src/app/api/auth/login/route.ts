import { NextResponse } from "next/server";
import { db, ensureDatabase, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, serviceErrorResponse } from "@/db/errors";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { jwtSecret, createToken, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    jwtSecret();
    await ensureDatabase();
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const foundUsers = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).limit(1);
    const user = foundUsers[0];

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const sessionUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role as any,
      university: user.university,
      department: user.department,
      rank: user.rank,
      meritCoins: user.meritCoins,
      xp: user.xp,
      avatarUrl: user.avatarUrl,
    };

    const token = createToken(sessionUser);
    await setSessionCookie(token);

    return NextResponse.json({ success: true, user: sessionUser });
  } catch (error) {
    if (classifyDatabaseIssue(error)) resetDatabaseReadiness();
    return serviceErrorResponse(error);
  }
}
