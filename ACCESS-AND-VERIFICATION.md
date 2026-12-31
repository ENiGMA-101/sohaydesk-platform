# Access, identity verification and staff appointments

SohayDesk separates **access rank** (permissions) from **merit level** (XP). Merit awards never grant administration powers. All members use the same `/login` page. Signup offers Student, Professional and General Member only; there are no privileged demo credentials or role switches on sign-in.

## 1. Install and migrate an existing deployment

Keep the existing database and environment variables. Back up your database before deploying.

```bash
npm ci
# Generate a new, independent secret; configure it as IDENTITY_ENCRYPTION_KEY
openssl rand -hex 32
npm run db:prepare
npm run build
```

Set the generated 64-hex-character secret in your server's `IDENTITY_ENCRYPTION_KEY` environment variable (and local `.env.local` for development). Never commit it, expose it as NEXT_PUBLIC, or reuse your JWT or Supabase key. Keep it stable across instances and deployments. Loss or rotation makes pending encrypted proofs unreadable; securely cancel or complete pending requests before rotating.

`db:prepare` creates two additional PostgreSQL tables, `account_access` and `role_requests`, with RLS enabled and no public policies. It does not replace the existing users table, seed fake records or delete community posts. The app's trusted server database connection should be the table owner / migration-capable role, not an anonymous Supabase client. Use `db:prepare`, not a destructive schema reset. The Drizzle push configuration excludes the two separately managed access tables.

## 2. Administration: no shared login credentials

1. Register the intended administrator using their actual email at `/register`.
2. On the trusted server or local terminal with the deployment's DATABASE_URL, execute:

```bash
npm run admin:promote -- YOUR_REGISTERED_EMAIL --confirm
```

3. Log in using that account's existing email and password. The **Admin dashboard**, **Access management**, **Post moderation**, and **Event review** links appear in the authenticated menu.
4. To appoint another staff member, have them register normally and submit their identity in **Role & verification**. Review and approve the community role first; then choose the member and assign a staff rank in **Access management → Manual staff appointments**.

There is no default username or password. The CLI is intentionally trusted provisioning, not an Internet-facing privilege selector. It may bootstrap a known administrator without a card; make sure the email belongs to the authorized operator. Existing admins retain access.

## 3. Permission and view matrix

| Rank | Community feed, own profile, teams, own applications/tasks | Private role review | Post moderation | Event review | Staff appointment | Full admin |
|---|---|---|---|---|---|---|
| General Member | Yes | No | No | No | No | No |
| University Student | Yes; student opportunities | No | No | No | No | No |
| Professional | Yes; professional projects | No | No | No | No | No |
| Collaborator | Yes; projects and teams | No | No | No | No | No |
| Faculty | Yes; find students / campus activities | No | No | No | No | No |
| Alumni | Yes; find students / campus community | No | No | No | No | No |
| Staff Associate | Yes | Yes | No | No | No | No |
| Moderator | Yes | Yes | Yes | No | No | No |
| Super Moderator | Yes | Yes | Yes | Yes | Moderator and Staff Associate only | No |
| Administrator | Yes | Yes | Yes | Yes | Super Moderator, Moderator, Staff Associate | Yes |

All normal community roles can use the existing community functionality. Their Role & verification workspace provides relevant shortcuts; the approved role is also visible in people/profile data. Faculty/alumni shortcuts use existing community pages, not fake dedicated mentoring features. No ordinary member can request or appoint a staff rank. Reviewers can approve requested ordinary roles only, cannot review themselves, cannot appoint administrators, and cannot promote their own access. A super moderator cannot appoint or remove another super moderator. Only admin can appoint a super moderator; admin is trusted CLI-only. Staff are returned to their last verified community role (or recorded signup category if no verified community role). Staff wanting a different community role first request an administrator to return them to ordinary access.

Private tasks, CVs and applications remain subject to ownership/participant rules. Holding a moderation role does not grant arbitrary access to those records. The included task/team/application permission patch narrows these rules and prevents duplicate accept/reward races. The administrator retains existing administrator-only oversight.

| Page | How to access |
|---|---|
| `/login` | All registered members, no rank selector |
| `/account/role` | Logged-in members; profile completion, identity application, history, active access |
| `/access-management` | Admin, Super Moderator, Moderator, Staff Associate; appointments additionally restricted to Admin/Super Moderator |
| `/moderation` | Admin, Super Moderator, Moderator |
| `/admin/event-sync` | Admin, Super Moderator |
| `/admin` | Admin only |

Server endpoints use the actual role from the database, not a browser-selected rank or the old JWT role claim. The UI refreshes session data when the tab regains focus and once per minute. Users can click Refresh status after approval; a new password or a second account is not required.

## 4. Role request and identity privacy

1. Login → **Role & verification** (also on My Profile).
2. Complete photo, headline, bio, location and skills, then choose an eligible community role.
3. Submit a genuine JPG/JPEG, PNG or WebP university or employee ID card (maximum 4 MB); students and alumni must use a university card. Faculty may submit a university card or a university employee ID. Add organization, optional department and consent.
4. Existing access remains unchanged while pending, rejected, cancelled or expired. First application retains signup access; later applications retain last approved access until a new decision.
5. An authorized reviewer opens the private card, compares the name and institution and checks the evidence supports the requested role. Reviewers must reject unsupported or unclear claims. Approval is a human review, not official university database validation.
6. Approval applies the role immediately, creates a notification and audit entry, and clears the encrypted image. Rejection records a reason and clears the image. Cancelling or expiration clears it too.

Cards are decoded, metadata stripped, resized to max 1600px and compressed to WebP (maximum 850 KB before encryption), then encrypted with AES-256-GCM using the server-only key. Do not upload an NID/passport. Redact nonessential numbers, addresses and barcodes while retaining sufficient evidence. The image is not a public avatar and is never put into the public Supabase Storage bucket. Only the applicant and authorized pending-request reviewer can retrieve it via the session-protected endpoint with no-store headers. Reviewer access is audited. Metadata and review outcomes remain in the private database; avoid personal card details in notes. A card cannot be viewed after a decision. Pending requests expire after 30 days. Daily configured event-sync cron also clears expired images; if cron is not active, run `npm run identity:cleanup` daily. Role APIs also clear expired proofs on access. Database backups may retain encrypted historical data until backup retention ends; arrange retention/deletion policy with your university or operator.

Identity-linked names and affiliations are locked during pending review and after approval to prevent silent identity changes. Institution changes after verification use a new approved role request; contact the trusted operator for legal name corrections. Normal profile details and photos remain editable.

Profile picture upload remains separate and uses the existing Supabase avatar compression (JPG/PNG/WebP inputs, converted to WebP up to 60 KB).

## 5. Passwords

Signup shows Weak, Moderate and Strong indicators, an optional show-password checkbox, password confirmation, and a cryptographically generated 20-character suggestion. New signup requires 12+ characters, at least three character types, eight distinct characters, and no obvious common patterns; bcrypt's 72-byte limit is enforced. Existing users can sign in using their own existing password. The strength indicator is guidance, not an exhaustive compromised-password check. Don't share or publish passwords; a password manager is recommended.

## 6. Validate before production

```bash
npm run test:access
npm run test:uap
npm run db:schema-check
npm run typecheck
npm run build
```

For full HTTP/database integration, use a disposable local PostgreSQL database (never production) and configured local Next.js dev server, with the identity encryption key set:

```bash
# Use a throwaway local DB and set the matching DATABASE_URL in the server and test shell.
npm run db:prepare
npm run dev
# in another terminal:
npm run test:permissions
npm run test:access:e2e
```

The integration tests create test accounts solely in the throwaway database; no fake community records are seeded into production. They require an actual running local PostgreSQL database and are not included in ordinary builds.
