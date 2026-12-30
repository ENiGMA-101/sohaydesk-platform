import nextEnv from "@next/env";
nextEnv.loadEnvConfig(process.cwd());
const databaseUrl=[process.env.DATABASE_URL,process.env.POSTGRES_URL,process.env.POSTGRES_URL_NON_POOLING].find(value=>value?.trim())?.trim();
import pg from "pg";
const [, , email, confirmation] = process.argv;
if (!email || confirmation !== "--confirm" || !databaseUrl) {
  console.error("Usage: npm run admin:promote -- registered-email@example.com --confirm");
  process.exit(1);
}
const pool = new pg.Pool({connectionString:databaseUrl});
try {
  const result = await pool.query("UPDATE users SET role='admin', updated_at=now() WHERE email=$1 RETURNING id, email", [email.trim().toLowerCase()]);
  if (result.rowCount !== 1) { console.error("Register the intended administrator account first."); process.exitCode = 1; }
  else console.log("Promoted existing user:", result.rows[0].email);
} finally {
  await pool.end();
}
