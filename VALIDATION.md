# Validation — Bangladesh edition

Source baseline: ENiGMA-101/sohaydesk-platform commit 7aeaace1ef2b4671b58c199d0158437af945553c (unified).

Checks run locally on the updated source:
- TypeScript typecheck: passed.
- Next.js production build: passed.
- Reference consistency: 8 divisions, 64 unique districts, 25 selected campus entries, 5 public event announcements, 2 public learning resources, 4 local photo files. Verified date filtering across the Asia/Dhaka day boundary.
- Database integration: an isolated in-memory PostgreSQL-compatible PGlite server (not a production PostgreSQL deployment). Drizzle schema push and reference-only seed passed. Read-only legacy audit found zero matches in the new database.
- API smoke: actual fresh database returned no users, posts, teams, hosted events, partners or skill programs; health check succeeded; unauthenticated session was null; demo switching returned 410; self-issued credentials returned 403; public/admin/application permissions and deterministic CV matching checked.
- Disposable integration test: registration, a blocked admin role attempt, zero initial XP/merit, login, pending post visibility and public user email omission all passed. These temporary records were only in the in-memory test database and are not included.
- Chromium browser smoke: home, campuses, events, skills hub, registration, login, dashboard and match page returned 200. Four campus photos loaded, university search and all 64 district selection options checked. No browser JS page errors observed. Home/campuses/registration/events at 390px had no horizontal overflow; eight checked desktop routes at 1440px had no horizontal overflow.

Limitations: no production database, existing hosted records, real email confirmation, university identity integration, payment gateways or independent certificate-provider API were available to test. External data is a dated snapshot, not a live synchronization feed. These smoke tests are not a comprehensive penetration/security or regression test. Use a fresh production database or audit and migrate genuine records carefully.

## Record-loading correction — follow-up validation

- Production build without runtime database or JWT secrets: passed. TypeScript check passed. Bootstrap table/column consistency check passed.
- Isolated PGlite PostgreSQL-compatible database: initial preparation created 21 empty tables. Concurrent first requests returned actual empty lists with HTTP 200. Repeated preparation preserved the same user and approved post IDs. Partial schema refused; its existing test row remained unchanged.
- Actual API test: registration, admin role provisioning, login, approved forum post creation, category filter, record retrieval, and repeated preparation passed. Demo switching and self-issuance are still disabled.
- Missing DB configuration: /api/health, posts, users and teams returned actionable HTTP 503 instead of an invented empty response. The public campus directory still loaded.
- Chromium: a real database record loaded; a simulated transient API failure kept the last loaded result; Retry recovered from the actual API. Changing tabs loaded proper filtered results. Checked people, teams, events, forum, help requests, achievements, skills, leaderboard, tasks, applications and notifications routes. No browser JS errors or mobile dashboard horizontal overflow were observed.
- The test users, posts, mock error response and database existed only in temporary isolated testing and are not shipped. No host/production database was accessed, changed, or validated. The precise cause of the reported hosted error is not confirmed.

## UAP edition — 30 December 2026
- Production Next.js build and TypeScript check passed.
- Full-source directory checks passed: 190 unique rows (173 universities, 13 affiliate colleges, 4 proposed). 10 linked UAP entries and 11 student-site links; local UAP image exists.
- Image test validated WebP output dimensions <=256 px and <=60 KiB; malformed and oversized inputs rejected.
- External event parser tests covered explicit year, ambiguous date, unsafe URL, non-BD location and deterministic dedup key.
- Disposable PostgreSQL-compatible PGlite socket database: preparation twice completed without seeding; health endpoint 200. Authenticated cron with no keys reported not configured/disabled; unauthenticated cron/avatars returned 401, admin event endpoint returned 403. Test-only cache record was hidden when pending, visible when approved, hidden after rejection, then removed. No fixtures shipped.
- Headless Chromium browser at desktop 1440 and mobile 390 widths: UAP search/filter, campus hub, recent updates, source photo, event page and dark navigation/link hover checked. Mobile page had no horizontal overflow. Browser checks covered representative pages rather than every legacy state.
- Actual Supabase Storage credentials, live Supabase DB connection, SerpApi key and deployment environment were not provided. No live external provider run or end-to-end production upload was performed.
