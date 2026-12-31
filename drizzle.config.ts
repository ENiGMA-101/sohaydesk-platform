import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";
import { databaseConnectionString } from "./src/db/config";
loadEnvConfig(process.cwd());
const url = databaseConnectionString();
if (!url) throw new Error("Set DATABASE_URL before running Drizzle.");
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  // Access tables are managed by db:prepare, not drizzle-kit push.
  tablesFilter: ["*", "!account_access", "!role_requests"],
  dbCredentials: { url },
});
