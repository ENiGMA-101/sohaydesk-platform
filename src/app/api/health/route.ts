import { ensureDatabase, pool, resetDatabaseReadiness } from "@/db";
import { classifyDatabaseIssue, issueMessages } from "@/db/errors";
export const dynamic = "force-dynamic";

export async function GET() {
  const headers = {"Cache-Control":"no-store"};
  try {
    await ensureDatabase();
    await pool.query("SELECT 1");
    return Response.json({ok:true,platform:"SohayDesk",status:"healthy",schema:"ready"},{headers});
  } catch (error) {
    resetDatabaseReadiness();
    const code = classifyDatabaseIssue(error) || "database_unavailable";
    return Response.json({ok:false,status:code,message:issueMessages[code]},{status:503,headers});
  }
}
