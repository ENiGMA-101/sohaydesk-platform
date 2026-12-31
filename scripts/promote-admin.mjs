import nextEnv from "@next/env";
nextEnv.loadEnvConfig(process.cwd());
import pg from "pg";
const databaseUrl=[process.env.DATABASE_URL,process.env.POSTGRES_URL,process.env.POSTGRES_URL_NON_POOLING].find(value=>value?.trim())?.trim();
const [, , email, confirmation] = process.argv;
if (!email || confirmation !== "--confirm" || !databaseUrl) {
  console.error("Run npm run db:prepare, then npm run admin:promote -- registered-email@example.com --confirm");
  process.exit(1);
}
const pool = new pg.Pool({connectionString:databaseUrl});
const c=await pool.connect();
try {
  await c.query("BEGIN");
  await c.query("SELECT pg_advisory_xact_lock(208602619,902623)");
  const result=await c.query("SELECT id,email,role FROM users WHERE email=$1 FOR UPDATE",[email.trim().toLowerCase()]);
  if(result.rowCount!==1)throw new Error("Register the intended administrator account first.");
  const u=result.rows[0];
  if(u.role!=="admin"){
    const signup=["general_user","university_student","professional"].includes(u.role)?u.role:"general_user";
    await c.query("INSERT INTO account_access(user_id,signup_role) VALUES($1,$2) ON CONFLICT(user_id) DO NOTHING",[u.id,signup]);
    await c.query("UPDATE users SET role='admin',updated_at=now() WHERE id=$1",[u.id]);
    await c.query("UPDATE role_requests SET status='cancelled',proof=NULL,reviewed_at=now(),review_note='Administrator appointment changed your access.' WHERE user_id=$1 AND status='pending'",[u.id]);
    await c.query("INSERT INTO audit_logs(user_id,action,details) VALUES($1,'admin_provisioned',$2)",[u.id,JSON.stringify({targetId:u.id,source:"trusted CLI"})]);
  }
  await c.query("COMMIT");
  console.log("Administrator account ready:",u.email);
} catch(e) {
  await c.query("ROLLBACK").catch(()=>{});
  console.error(e.code==="42P01"?"Run npm run db:prepare first.":e.message==="Register the intended administrator account first."?e.message:"Administrator provisioning failed. Check configuration.");
  process.exitCode=1;
} finally {
  c.release();await pool.end();
}
