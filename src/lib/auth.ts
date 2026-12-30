import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { db, ensureDatabase } from "@/db";
import { ConfigurationError } from "@/db/errors";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith("replace-with-")) {
    throw new ConfigurationError("auth_not_configured");
  }
  return secret;
}
const COOKIE_NAME = "sohaydesk_session";

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: "general_user" | "university_student" | "professional" | "admin";
  university?: string | null;
  department?: string | null;
  rank: string;
  meritCoins: number;
  xp: number;
  avatarUrl?: string | null;
}

export function createToken(user: SessionUser): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      university: user.university,
      department: user.department,
      rank: user.rank,
      meritCoins: user.meritCoins,
      xp: user.xp,
      avatarUrl: user.avatarUrl,
    },
    jwtSecret(),
    { expiresIn: "7d" }
  );
}

export function verifyToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, jwtSecret()) as SessionUser;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
      return null;
    }

    const decoded = verifyToken(token);
    if (!decoded) return null;

    await ensureDatabase();
    // Refresh fresh data from DB
    const found = await db.select().from(users).where(eq(users.id, decoded.id)).limit(1);
    if (!found[0]) return null;

    const u = found[0];
    return {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role as SessionUser["role"],
      university: u.university,
      department: u.department,
      rank: u.rank,
      meritCoins: u.meritCoins,
      xp: u.xp,
      avatarUrl: u.avatarUrl,
    };
  } catch (err) {
    console.error("Error getting current user:", err);
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export function calculateRank(xp: number): string {
  if (xp >= 3000) return "Elite Contributor";
  if (xp >= 1500) return "Advanced Contributor";
  if (xp >= 500) return "Skilled Contributor";
  if (xp >= 100) return "Contributor";
  return "Newbie";
}
