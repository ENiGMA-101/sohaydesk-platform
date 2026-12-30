import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createToken, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { roleKey } = await req.json();

    let targetEmail = "tanvir.buet@sohaydesk.org"; // default student
    if (roleKey === "admin") targetEmail = "admin@sohaydesk.org";
    else if (roleKey === "student") targetEmail = "tanvir.buet@sohaydesk.org";
    else if (roleKey === "professional") targetEmail = "dr.sadia@sohaydesk.org";
    else if (roleKey === "general_user") targetEmail = "rahim.shop@sohaydesk.org";
    else if (roleKey === "designer") targetEmail = "sumaiya.du@sohaydesk.org";

    const found = await db.select().from(users).where(eq(users.email, targetEmail)).limit(1);
    if (!found[0]) {
      return NextResponse.json({ error: "Target user not found" }, { status: 404 });
    }

    const u = found[0];
    const sessionUser = {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role as any,
      university: u.university,
      department: u.department,
      rank: u.rank,
      meritCoins: u.meritCoins,
      xp: u.xp,
      avatarUrl: u.avatarUrl,
    };

    const token = createToken(sessionUser);
    await setSessionCookie(token);

    return NextResponse.json({ success: true, user: sessionUser });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
