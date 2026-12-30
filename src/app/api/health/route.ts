import { db } from "@/db";
import { sql } from "drizzle-orm";
import { users } from "@/db/schema";
import { seedDatabase } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`select 1`);

    // Ensure database is populated with Bangladesh demonstration data
    try {
      const u = await db.select().from(users).limit(1);
      if (u.length === 0) {
        await seedDatabase();
      }
    } catch (e) {
      console.warn("Auto-seed on healthcheck note:", e);
    }

    return Response.json({ ok: true, platform: "SohayDesk", status: "healthy" });
  } catch (err: any) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}
