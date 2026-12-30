// Keep one explicit database target. Do not silently fall back to a different
// database, create demo accounts, or turn off TLS certificate verification.
export function databaseConnectionString() {
  return [process.env.DATABASE_URL, process.env.POSTGRES_URL, process.env.POSTGRES_URL_NON_POOLING]
    .find(value => value?.trim())?.trim();
}
