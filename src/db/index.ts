import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, type PoolClient } from "pg";
import { databaseConnectionString } from "./config";
import { ConfigurationError } from "./errors";
import { expectedColumns, initialStatements } from "./initial-schema";

const databaseUrl = databaseConnectionString();
const globalForDb = globalThis as typeof globalThis & {
  __sohaydeskPool?: Pool;
  __sohaydeskReady?: Promise<void>;
};

// Pool construction is lazy: a missing runtime secret must not break a Next
// build or the public campus directory. ensureDatabase guards all DB routes.
export const pool = globalForDb.__sohaydeskPool ?? new Pool({
  connectionString: databaseUrl,
  connectionTimeoutMillis: 6500,
  idleTimeoutMillis: 30000,
  max: 8,
});
if (!globalForDb.__sohaydeskPool) {
  pool.on("error", () => {
    globalForDb.__sohaydeskReady = undefined;
    console.error("SohayDesk database connection closed.");
  });
  globalForDb.__sohaydeskPool = pool;
}
export const db = drizzle(pool);

type SchemaState = "ready" | "empty" | "incompatible";
async function schemaState(client: Pick<PoolClient, "query">): Promise<SchemaState> {
  const expected = Object.entries(expectedColumns);
  const result = await client.query<{table_name: string; column_name: string}>(
    "SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = ANY($1::text[])",
    [expected.map(([name]) => name)]
  );
  if (result.rows.length === 0) return "empty";
  const tables = new Map<string, Set<string>>();
  for (const row of result.rows) {
    if (!tables.has(row.table_name)) tables.set(row.table_name, new Set());
    tables.get(row.table_name)!.add(row.column_name);
  }
  return expected.every(([name, cols]) => cols.every(c => tables.get(name)?.has(c))) ? "ready" : "incompatible";
}

async function prepareDatabase(allowCreate: boolean) {
  if (!databaseUrl) throw new ConfigurationError("database_not_configured");
  const client = await pool.connect();
  try {
    // The Drizzle schema and bootstrap both use public. Reject a different
    // search path rather than silently querying a different schema.
    const search = await client.query<{schema: string}>("SELECT current_schema() AS schema");
    if (search.rows[0]?.schema !== "public") throw new ConfigurationError("database_schema_incompatible");
    const before = await schemaState(client);
    if (before === "ready") return;
    if (before === "incompatible") throw new ConfigurationError("database_schema_incompatible");
    if (!allowCreate) throw new ConfigurationError("database_schema_missing");

    // Safe, atomic first initialization only. Concurrent server instances
    // serialize the setup; existing tables/rows are never erased or altered.
    await client.query("BEGIN");
    try {
      await client.query("SET LOCAL lock_timeout = '5s'");
      await client.query("SELECT pg_advisory_xact_lock(208602619, 902621)");
      const lockedState = await schemaState(client);
      if (lockedState === "incompatible") throw new ConfigurationError("database_schema_incompatible");
      if (lockedState === "empty") {
        for (const statement of initialStatements) await client.query(statement);
        if (await schemaState(client) !== "ready") throw new ConfigurationError("database_schema_incompatible");
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      throw error;
    }
  } finally {
    client.release();
  }
}

/** Explicitly configured PostgreSQL only; never create or seed community rows. */
export function ensureDatabase(forcePrepare = false): Promise<void> {
  if (!globalForDb.__sohaydeskReady) {
    const pending = prepareDatabase(forcePrepare || process.env.DATABASE_AUTO_INIT !== "false");
    globalForDb.__sohaydeskReady = pending;
    pending.catch(() => {
      if (globalForDb.__sohaydeskReady === pending) globalForDb.__sohaydeskReady = undefined;
    });
  }
  return globalForDb.__sohaydeskReady;
}

export function resetDatabaseReadiness() {
  globalForDb.__sohaydeskReady = undefined;
}
