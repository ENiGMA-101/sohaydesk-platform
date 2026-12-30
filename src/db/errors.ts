export type DatabaseIssue = "database_not_configured" | "database_unavailable" | "database_authentication_failed" | "database_schema_missing" | "database_schema_incompatible" | "database_permission_denied" | "auth_not_configured";

export class ConfigurationError extends Error {
  constructor(public readonly code: DatabaseIssue) {
    super(code);
    this.name = "ConfigurationError";
  }
}

export const issueMessages: Record<DatabaseIssue, string> = {
  database_not_configured: "Database is not configured. Set DATABASE_URL in the server environment.",
  database_unavailable: "Database connection is unavailable. Check the hosting database connection and retry.",
  database_authentication_failed: "Database connection credentials were rejected. Check the server environment.",
  database_schema_missing: "Database tables are missing. Run npm run db:prepare on the configured database.",
  database_schema_incompatible: "Database schema is incomplete or incompatible. Back up the database and review the migration guide.",
  database_permission_denied: "Database permissions are insufficient. Run npm run db:prepare with an authorized database role.",
  auth_not_configured: "Account authentication is not configured. Set a strong JWT_SECRET on the server.",
};

export function classifyDatabaseIssue(error: unknown): DatabaseIssue | undefined {
  let current: unknown = error;
  for (let i = 0; i < 8 && current && typeof current === "object"; i++) {
    if (current instanceof ConfigurationError) return current.code;
    const e = current as {code?: string; cause?: unknown; message?: string};
    const code = e.code || "";
    if (code === "28P01" || code === "28000") return "database_authentication_failed";
    if (code === "42P01" || code === "42703" || code === "42804" || code === "3F000") return "database_schema_incompatible";
    if (code === "42501") return "database_permission_denied";
    if (code.startsWith("08") || ["3D000","57P01","57P02","57P03","53300","53400","55P03","57014","ECONNREFUSED","ENOTFOUND","ETIMEDOUT","EAI_AGAIN","ECONNRESET","EHOSTUNREACH","ENETUNREACH","DEPTH_ZERO_SELF_SIGNED_CERT","SELF_SIGNED_CERT_IN_CHAIN","UNABLE_TO_VERIFY_LEAF_SIGNATURE","CERT_HAS_EXPIRED","ERR_TLS_CERT_ALTNAME_INVALID"].includes(code) ||
        /connection (?:terminated|timeout)|timeout exceeded when trying to connect|invalid connection string|password must be a string/i.test(e.message || "")) return "database_unavailable";
    current = e.cause;
  }
}

export function serviceErrorResponse(error: unknown) {
  const issue = classifyDatabaseIssue(error);
  // Never return raw SQL, stack traces, connection strings, or passwords.
  console.error("SohayDesk request failed:", issue || "internal_error");
  return Response.json(
    issue ? {error: issueMessages[issue], code: issue} : {error:"Request could not be completed. Please try again.",code:"internal_error"},
    {status: issue ? 503 : 500, headers:{"Cache-Control":"no-store"}},
  );
}
