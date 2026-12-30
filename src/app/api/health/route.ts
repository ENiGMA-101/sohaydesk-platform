import { db } from "@/db";
import { sql } from "drizzle-orm";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ok:true,platform:"SohayDesk",status:"healthy"});
  } catch {
    return Response.json({ok:false,status:"database_unavailable"},{status:503});
  }
}
