import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

async function main() {
  const { seedDatabase } = await import("../db/seed");
  const { pool } = await import("../db/index");
  try {
    await seedDatabase();
  } catch {
    console.error("Reference taxonomy initialization failed. Check npm run db:prepare.");
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
main().catch(() => {process.exitCode = 1;});
