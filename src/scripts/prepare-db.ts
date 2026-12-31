import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

async function main() {
  const { ensureDatabase, pool } = await import("../db/index");
  const { classifyDatabaseIssue, issueMessages } = await import("../db/errors");
  try {
    await ensureDatabase(true);
    const {ensureExternalEventCache}=await import("../lib/external-events");
    await ensureExternalEventCache();
    const {ensureAccessSchema,expireProofs}=await import("../lib/access-db");
    await ensureAccessSchema();
    await expireProofs();
    console.log("Database schema ready. Existing community records preserved; expired identity proofs removed.");
  } catch (error) {
    const code = classifyDatabaseIssue(error);
    console.error(code ? issueMessages[code] : "Database preparation failed. Review the server configuration and permissions.");
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
main().catch(() => { process.exitCode = 1; });
