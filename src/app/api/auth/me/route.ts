import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    let user = await getCurrentUser();

    // If no user cookie yet, auto-select Tanvir Hasan (BUET Student & Team Nexus Lead) for smooth first-time demo experience
    if (!user) {
      const defaultUser = await db
        .select()
        .from(users)
        .where(eq(users.email, "tanvir.buet@sohaydesk.org"))
        .limit(1);

      if (defaultUser[0]) {
        const u = defaultUser[0];
        user = {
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
      }
    }

    return NextResponse.json({ user });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
