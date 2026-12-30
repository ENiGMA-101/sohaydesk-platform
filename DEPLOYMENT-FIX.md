# SohayDesk — database / records loading fix

The screenshot reported "Platform records could not be loaded" while static public campus events were visible. That indicates a failed platform API request, not proof that the database actually contains no posts. The live deployment URL, database settings and logs were not supplied, so its exact cause remains unconfirmed.

## Deploy the corrected version

1. Back up an existing production database and keep its connection string. Do not create a new database if you need to retain genuine existing accounts and records.
2. Replace the application source with this version. Preserve hosting environment variables. Set `DATABASE_URL` to the intended PostgreSQL URL. If it is not set, `POSTGRES_URL` or `POSTGRES_URL_NON_POOLING` are recognized. No hardcoded database/password or public credentials are included.
3. Keep the existing strong `JWT_SECRET` (at least 32 characters), or generate one for a new deployment. Changing it signs existing sessions out.
4. Run `npm ci`, then `npm run db:prepare`, then `npm run build`. Start with `npm start` (or your host's Next.js runtime). Set the environment variables in the runtime and preparation environment, not just the build environment. A local `.env.local` or `.env` also works.
5. Open `/api/health` on your deployment. Expect HTTP 200, `{"ok":true,"platform":"SohayDesk","status":"healthy","schema":"ready"}`. Then open `/api/posts?status=approved`.

A new empty configured database can also be prepared automatically on the first database request, including health checks. This is atomic, concurrency-safe on PostgreSQL and creates only the 21 empty tables from the schema. No dummy users or posts are created. Set `DATABASE_AUTO_INIT=false` to disable automatic preparation and run the explicit preparation command with a schema-authorized database role before deployment. Use PostgreSQL 13 or newer in the public schema.

## Status and action

| Health status | Action |
| --- | --- |
| healthy / schema ready | Database is reachable and contains expected application table columns. Check whether approved posts actually exist. |
| database_not_configured | Set the runtime database URL and restart/redeploy. |
| database_unavailable | Check whether database is running, reachable, TLS is configured correctly, and the connection string is valid. |
| database_authentication_failed | Check database username/password in hosting settings; don't share secrets publicly. |
| database_schema_missing | Run `npm run db:prepare` against the intended empty database. |
| database_schema_incompatible | The expected public tables/columns are incomplete or in a different schema. Back up the DB; have the operator review the actual schema and run an appropriate migration. Never force a schema push on an unknown production database. |
| database_permission_denied | Give the deployment role the required table access; use an authorized migration role for initial setup. |

The readiness check verifies tables and column names, not all constraints or the semantic correctness of existing data. Existing databases with the previous project's schema do not need table recreation; no column drops, row deletes or resets are performed. Run the read-only `npm run audit:legacy-data` before restoring historical demonstration content; import/review only genuine records. If original credentials or data were lost, a ZIP cannot reconstruct them.

## Feed behavior

- Retry and Refresh reload from the API using no-store requests.
- Switching categories/searching aborts older requests, avoiding stale responses from out-of-order loads.
- Returning to the tab or reconnecting triggers a reload for primary record lists.
- Failed requests now display an actionable error rather than falsely reporting an empty community.
- Empty approved-post lists remain empty until genuine users submit a post and an authorized administrator approves it (admins' own posts publish immediately).
- Public Bangladesh campus/event/reference content stays accessible even when PostgreSQL is unavailable.

No live deployment was changed or verified by this package. Use the same real database URL to retain records. If the server is disconnected or credentials are missing, this ZIP cannot bypass the infrastructure dependency.
