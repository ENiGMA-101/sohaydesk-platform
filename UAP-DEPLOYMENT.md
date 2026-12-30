# SohayDesk Bangladesh — UAP edition

## What's new
- Directory: all 190 institution rows in the specified Wikipedia snapshot; 173 universities, 13 affiliated colleges, 4 proposed universities. Search, filter by type/division, pagination, source links and a featured UAP hub.
- /campuses/uap: UAP student portals, 10 real campus updates, real licensed UAP campus photo (2017). UAP updates appear in the dashboard sidebar and recent events on /events. The site does not invent upcoming UAP events.
- Hover and dark-mode contrast adjustments across the navigation and buttons. Mobile layout remains responsive.
- Profile owner can upload a public photo. Browser downsizes it; server validates and re-encodes to WebP, maximum 256x256, 60 KiB. Updates overwrite one object per account. Only URL stored in the database.
- External event cache uses an additive private table, separate from platform-hosted events and enrollments. Provider access and moderation are server-side.

## 1. Fix your existing database connection first
Back up the existing Supabase database before deployment. Do not erase real records or run destructive schema changes.
In Supabase's Connect dialog copy the **Session pooler** PostgreSQL connection URI (often port 5432) if your host lacks IPv6. Use the supplied username, host, project reference and correctly URL-encoded database password. Direct connections may be IPv6-only. Do not substitute an anon API key for your PostgreSQL password. Configure SSL according to the connection instructions; never disable certificate verification just to bypass a failing connection.

Keep `DATABASE_URL` and `JWT_SECRET` in the server runtime environment. Then:

```bash
npm ci
npm run db:prepare
npm run data:check
npm run test:uap
npm run build
npm start
```

`db:prepare` creates core tables only in a completely empty configured database, then adds the external_event_cache table and index if absent. It enables RLS on the new cache table. Existing core rows are not deleted, seeded, or modified. For production, run with a migration-capable PostgreSQL role; the server needs access to the cache and other existing SohayDesk tables. Do not use `db:push` to manage the separately prepared cache. Check /api/health for connection/schema status (see DEPLOYMENT-FIX.md). Public UAP reference content works independently of backend availability.

## 2. Supabase profile pictures
In Supabase Storage create a dedicated bucket named **avatars**:
- Public bucket (the intended profile photos are publicly visible).
- Allowed MIME type: image/webp; max file size: 60 KB or 61440 bytes (if the interface uses MB, choose a cap of at least 0.06 MB).
- Do not add anonymous write/update policies. Server-only upload route verifies the signed-in SohayDesk account and stores a single path per account.
- Set `SUPABASE_URL` to your Supabase project HTTPS API URL; set `SUPABASE_SERVICE_ROLE_KEY` to the server-only service_role key; `SUPABASE_AVATAR_BUCKET=avatars`. Never prefix a service key with NEXT_PUBLIC_ or commit it. No service key is required for public images to load.
- Sign in → My Profile → Change photo. Choose a JPEG, PNG or WebP below 10 MB. The final image is 60 KiB maximum, with source metadata removed. Other existing remote avatar URLs are not automatically deleted. The raw image isn't stored in PostgreSQL.

## 3. Fresh event syncing
Set `SERPAPI_API_KEY` if you have an active plan. `CODEFORCES_SYNC_ENABLED=true` optionally enables free worldwide programming contests. Set `CRON_SECRET` to a random 32+ character value. The included vercel.json schedules one invocation daily at 02:00 UTC (08:00 Bangladesh time). Other hosts can call GET /api/cron/sync-events with the Authorization: Bearer secret header on a daily scheduler. Manual sync is available in Admin Dashboard → Review and sync external events. Verify provider quotas and host plan before activating. SerpApi consumes up to two Google Events requests per run, Codeforces one request.

The Google Events API currently documents US/English results, so Dhaka/Bangladesh scope is in the search query and returned location is checked. There may be no results. No year is guessed from ambiguous dates. A human admin must verify and approve every listing and enter a confirmed current/future date if necessary. Duplicate title/date/scope entries are upserted; materially changed links or locations return approved listings to pending review. Online contests are labelled worldwide; no fake ticket/seat data is created. Approved listings disappear after their dates pass or when not seen for 21 days. Provider errors are visible to administrators. User-facing event lists read the cache, not the paid API.

## 4. Verification and limits
The package ships source code and setup instructions, not production credentials, deployment, live database records, or a populated external provider cache. No fake people/posts/events have been added. UAP updates use the official sources checked on 30 Dec 2026; follow official links for newer announcements. A real Supabase storage upload and a paid SerpApi run require your configured credentials and should be tested in staging.
