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
