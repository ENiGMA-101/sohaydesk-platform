import "dotenv/config";
import pg from "pg";
const [, , email, confirmation] = process.argv;
if (!email || confirmation !== "--confirm" || !process.env.DATABASE_URL) {
  console.error("Usage: npm run admin:promote -- registered-email@example.com --confirm");
  process.exit(1);
}
const pool = new pg.Pool({connectionString:process.env.DATABASE_URL});
try {
  const result = await pool.query("UPDATE users SET role='admin', updated_at=now() WHERE email=$1 RETURNING id, email", [email.trim().toLowerCase()]);
  if (result.rowCount !== 1) { console.error("Register the intended administrator account first."); process.exitCode = 1; }
  else console.log("Promoted existing user:", result.rows[0].email);
} finally {
  await pool.end();
}
