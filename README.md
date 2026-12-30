# SohayDesk — Bangladesh edition

A campus and community collaboration platform for Bangladesh, built with Next.js, TypeScript, Tailwind CSS, Drizzle ORM, and PostgreSQL. It supports moderated posts, help requests, teams, tasks, community members, merit-based contributions, locally relevant public event discovery, and learning resources.

## What changed

- Bangladesh district selection covers 8 divisions and 64 districts.
- A searchable directory includes all 190 institution rows in the supplied Wikipedia snapshot, with proposed and affiliated institutions labelled separately and UGC references.
- Five dated public university announcements link to their organizers, rather than inventing attendance, capacity, registrations, or partnerships.
- Muktopaath and the National Skills Portal link directly to their providers.
- Five real campus photographs are included with CC BY-SA 4.0 credits.
- No demo accounts, automatic login, fabricated community activity, demo seed events, partners, certificates, or ranking data are created. Member-submitted information is not independently verified by default.
- Matching now uses explainable keyword relevance (Bangla/English), literal CV skill mentions, and skill overlap; it does not generate invented AI confidence or competency scores.
- Authentication, approval checks, application/CV privacy and configuration have been tightened. Credentials cannot be self-issued.

See [UAP-DEPLOYMENT.md](UAP-DEPLOYMENT.md) for the new University of Asia Pacific hub, Supabase avatar configuration, cron and moderation. See [DATA-SOURCES.md](DATA-SOURCES.md) for citations, limitations, and a reference update workflow. The Unslop UI refresh and the original app architecture are preserved.

## Local setup

Requirements: Node.js 20.9+ (prefer current LTS), npm, and a PostgreSQL database.

```bash
npm ci
cp .env.example .env
openssl rand -hex 32
```

In `.env`, set `DATABASE_URL` to your intended PostgreSQL database (use a fresh dedicated database for a new deployment) and paste the generated value for `JWT_SECRET`. Never commit the populated environment file. Then:

```bash
npm run db:prepare   # safe initial preparation; no fabricated records
npm run db:seed     # optional: skill taxonomy only, no members or activity
npm run dev
```

Visit http://localhost:3000. Register with your own email; there is no demo password or automatic account. To provision the first administrator, register the intended admin account and run on the trusted server:

```bash
npm run admin:promote -- your-registered-email@example.com --confirm
```

For production, configure the runtime database and secret before starting (building requires neither secret):

```bash
npm run typecheck
npm run data:check
npm run db:schema-check
npm run build
npm start
```

## Existing deployments: important

The previously deployed database may contain the original seed's fictional accounts, posts, partners, events, certificates, rewards, applications, tasks, and notifications. This source-code update does not remotely modify or erase a database.

1. Back up the existing database before any migration.
2. Prefer a clean, new database and import **only independently reviewed genuine records**.
3. To assess a previous deployment, point `DATABASE_URL` at the intended database and run `npm run audit:legacy-data`. It reports possible matches to known old seed identifiers without modifying any row. A match requires human review; zero exact matches does not rule out edited/derived demo data.
4. Review all dependent records and disable old demo accounts; rotate the auth secret and any compromised passwords. Do not blindly delete by name or email.
5. Review the schema change carefully before running `npm run db:push` against a database containing actual user records.

The readiness endpoint also checks the expected database tables/columns. The first database request can create the 21 application tables **only if no SohayDesk tables exist**, atomically and without seeding community data. It does not change existing table definitions or records. A partial/incompatible schema is rejected rather than silently modified. Set `DATABASE_AUTO_INIT=false` if the runtime database user is read-only or migrations must be run separately, and use `npm run db:prepare` with an authorized role on the intended database. [DEPLOYMENT-FIX.md](DEPLOYMENT-FIX.md) describes connection and schema troubleshooting.

## Production work still recommended

- Implement email confirmation, password reset, rate limiting, session revocation and verified student/organization review.
- Introduce a documented moderator evidence workflow for external events, partner claims, task rewards and independently issued credentials.
- Configure the optional event sync providers and regularly review imported listings.
- Configure validated avatar object storage; extend consent/revocation, retention rules, CV handling, backups and monitoring.
- Add integration tests against a dedicated PostgreSQL server and a staging deployment before production. No financial transaction or real payment processing is claimed.
- Replace in-memory matching searches with indexes/vector search only when scale and validation justify it.

## Interface refresh and attribution

The earlier UI was refreshed using the [unslop](https://github.com/heydamir/unslop) workflow by Damir Sokolovsky, licensed under CC BY 4.0. See [UNSLOP-CHANGES.md](UNSLOP-CHANGES.md) for the previous refresh. Its limitations regarding demo data and auth describe the prior version; this Bangladesh edition addresses those parts.
