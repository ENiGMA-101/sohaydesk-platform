<div align="center">

# SohayDesk

**Connect. Collaborate. Contribute.**

A campus-first collaboration platform for students, professionals and communities in Bangladesh.

[Explore the project](#overview) · [See it in action](#product-demo) · [How it works](#how-it-works) · [Run locally](#getting-started) · [Data and trust](#data-and-trust)

<img src="docs/media/campus-collaboration-3d.webp" width="820" alt="3D conceptual illustration of Bangladeshi students collaborating on a laptop, with symbols for requests, teams, events and recognition">

<sub>Conceptual 3D illustration of the SohayDesk experience — not a photograph of real users or a specific campus.</sub>

**Next.js · React · TypeScript · Tailwind CSS · PostgreSQL · Drizzle ORM**

</div>

---

## Overview

**SohayDesk helps people find the right people to solve real problems.** It brings requests for help, student talent, project teams, campus information, events and contribution tracking into one workspace.

A student might need a teammate for a research project. A community group might need a designer for an awareness campaign. A small business might need someone to build a simple inventory system. Instead of relying entirely on scattered messages and personal contacts, they can post a request, discover relevant contributors and manage the work in SohayDesk.

The long-term goal is to make cross-university collaboration easier across Bangladesh. The current edition gives special attention to the **University of Asia Pacific (UAP)** while providing a searchable national university directory.

### The problem we are solving

| The challenge | How SohayDesk helps |
| --- | --- |
| Students struggle to find people with complementary skills. | Search actual member profiles and listed skills; discover or form teams. |
| Opportunities are scattered across social groups and websites. | Browse moderated help requests, discussions, and sourced campus announcements. |
| Informal collaboration is difficult to track. | Submit applications, assign tasks, share work evidence and review completion. |
| Contributions can be difficult to demonstrate. | Record verified task contributions and award in-platform merit points and experience (XP). |
| Campus resources can be hard to find. | A Bangladesh university directory and dedicated UAP hub link to relevant sources. |

SohayDesk is an independent project, not an official university portal, admission service, recruitment agency or payment platform.

## Product demo

<div align="center">

<img src="docs/media/campus-demo.gif" width="900" alt="Actual local SohayDesk screen recording showing university search, the UAP hub, news and event filters, dark mode, and student website links">

<sub>Live interaction captured from the local application: search for UAP, explore campus updates, filter news and past events, switch to dark mode, and find student websites.</sub>

</div>

<details>
<summary><strong>View more screenshots</strong></summary>

### Landing page

![Actual SohayDesk landing page showing the community collaboration concept](docs/media/landing-page.png)

### Bangladesh university directory

![Actual campus directory with university search, institution type and division filters](docs/media/campus-directory.png)

### UAP campus hub

![Actual UAP hub showing recent news, notices and a credited UAP campus photograph](docs/media/uap-hub.png)

### Student resources and dark mode

![Actual UAP student website links](docs/media/uap-resources.png)

![Actual UAP campus hub in dark mode](docs/media/uap-dark-mode.png)

### Mobile experience

<img src="docs/media/mobile-uap.png" width="310" alt="Actual SohayDesk UAP hub on a 390-pixel-wide mobile viewport">

All screenshots and the animation were captured from the local UAP edition. They show public reference content, not fabricated accounts, activity or live production metrics.

</details>

## How it works

![2D help-request workflow: post, moderate, find and apply, do the work, verify, recognize; revisions return the task to work](docs/media/workflow.svg)

1. **Post a request.** Describe what you need, the required skills, and where the work takes place.
2. **Review the request.** Submissions from ordinary members enter the administrator's moderation queue. Approved posts become visible to others.
3. **Find contributors.** Interested members or teams apply. The request owner or an administrator selects an applicant.
4. **Collaborate.** An assigned task tracks progress. Contributors submit notes, links or evidence of their work.
5. **Review the result.** The owner can request a revision, or the owner or an administrator can verify completion.
6. **Recognize contributions.** Verified work can generate merit points and XP in the platform. These points are not money or redeemable currency.

### A simple example

Suppose a UAP student is building a website for a university club and needs design help. They post a help request, stating the required skills and deadline. After approval, an interested designer or team applies. The student selects a contributor, tracks the work and reviews the final submission. Once the task is verified, SohayDesk records the contribution.

*This is an illustrative use case, not a claim about an actual registered user, project or partnership.*

## Core features

| Feature | What it does | Application route |
| --- | --- | --- |
| Community workspace | Approved help requests, discussions and achievements | `/dashboard`, `/help-requests`, `/forum`, `/achievements` |
| People and teams | Discover public profiles, search skills, create teams and invite members | `/people`, `/teams` |
| Applications and tasks | Apply for work, select contributors, track submissions and reviews | `/my-applications`, `/tasks` |
| Skills and request matching | Bangla/English keyword relevance, profile-skill overlap and CV text skill extraction | `/ai-match` |
| Member profiles | Skills, university affiliation, availability, public profile pictures and CV visibility settings | `/profile` |
| University directory | Search institutions by name, acronym and location; filter by institution type and division | `/campuses` |
| UAP campus hub | Curated notices, news, past events and useful student websites | `/campuses/uap` |
| Events and learning | Official announcements, reviewed external event listings, local learning resources and platform events | `/events`, `/skills-hub` |
| Recognition | Merit points, experience, ranks and leaderboard information based on stored records | `/leaderboard` |
| Administration | Post review, account and task oversight, merit awards and external-event moderation | `/admin`, `/admin/event-sync` |

The matching page uses explainable text and skill matching; it does **not** call a generative AI model or claim to measure a person's verified ability.

## Bangladesh and UAP focus

The included reference dataset covers the following:

| Included data | Coverage |
| --- | --- |
| Bangladesh geography | 8 divisions, 64 districts |
| University entries | 173 listed universities |
| Related institutions | 13 affiliated colleges and 4 proposed institutions, separately labelled |
| UAP campus content | 10 source-linked notices, news and past event updates |
| UAP student resources | 11 university and related official websites |
| Other event references | 5 dated official university announcements in the bundled snapshot |
| Learning resources | Muktopaath and the National Skills Portal |

The **190 directory rows** represent the supplied Wikipedia list snapshot, not a claim that every entry is an active, approved or accredited university. Individual status and admission eligibility must be checked with the University Grants Commission (UGC) and the institution itself.

### University of Asia Pacific

The UAP hub is the first focused campus experience. It centralizes official notices, academic resources, department and club links, and past-event coverage. The dashboard also highlights sourced UAP updates.

The static campus snapshot was checked on **30 December 2026**. Completed events are labelled as past events rather than fabricated upcoming opportunities. For current schedules, follow each original source.

## System architecture

SohayDesk is a full-stack Next.js application. The browser renders the workspace, and server-side API routes enforce account permissions and access the database. The public reference directory uses included source files and does not depend on a live database connection.

```mermaid
flowchart TD
    User["Student / professional / community member"] --> UI["Next.js + React UI"]
    UI --> Ref["Bundled Bangladesh and UAP data"]
    UI --> API["Next.js API routes"]
    Admin["Administrator"] --> UI
    API --> Auth["JWT session + authorization"]
    API --> DB["Drizzle ORM + PostgreSQL"]
    DB --> Records["Accounts, posts, teams, tasks and rewards"]
    DB --> Cache["Reviewed external event cache"]
    API --> Avatar["Image validation + WebP compression"]
    Avatar --> Storage["Supabase Storage (optional)"]
    Scheduler["Daily scheduler / manual sync"] --> Sync["Protected event sync route"]
    Providers["SerpApi + Codeforces (optional)"] --> Sync
    Sync --> Cache
```

### Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js App Router, React, TypeScript, Tailwind CSS, Lucide icons |
| Server | Next.js Route Handlers, Node.js |
| Data | PostgreSQL, Drizzle ORM, node-postgres |
| Authentication | JWT sessions, bcrypt password hashing |
| Profile images | Sharp WebP compression and optional Supabase Storage |
| Event discovery | Optional SerpApi Google Events and Codeforces integrations, cached in PostgreSQL |
| Deployment | Node.js-compatible Next.js hosting; optional Vercel Cron |

### External event pipeline

```mermaid
flowchart LR
    A["External event provider"] --> B["Scheduled or manual sync"]
    B --> C["Validate and deduplicate"]
    C --> D["Pending review"]
    D --> E{"Admin approves?"}
    E -->|"Yes"| F["Publish reviewed listing"]
    E -->|"No"| G["Keep unpublished"]
    F --> H["Hide expired or stale events"]
```

External results are not automatically trusted. An administrator verifies the source and date before publication. The app reads the cache, rather than calling a paid event API for every visitor. Codeforces contests are explicitly identified as worldwide online contests; they are not presented as local Bangladesh events.

## Getting started

### Prerequisites

- Node.js 20.9 or newer (a current LTS release is recommended).
- npm.
- A PostgreSQL database, such as a Supabase PostgreSQL project.
- Optional Supabase Storage and external event provider credentials.

### 1. Get the source code

```bash
git clone https://github.com/ENiGMA-101/sohaydesk-platform.git
cd sohaydesk-platform
npm ci
```

If you downloaded the source ZIP instead, extract it, open the `sohaydesk-platform` directory, and run `npm ci`. The ZIP may contain updates that have not yet been pushed to GitHub.

### 2. Configure environment variables

Copy the example file and generate a private authentication secret:

```bash
cp .env.example .env
openssl rand -hex 32
```

On Windows PowerShell, use `Copy-Item .env.example .env`; generate a secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` if OpenSSL is unavailable.

Set these values in `.env`:

```dotenv
DATABASE_URL="postgresql://USERNAME:PASSWORD@HOST:5432/DATABASE"
JWT_SECRET="PASTE_YOUR_GENERATED_PRIVATE_SECRET"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
DATABASE_AUTO_INIT="true"
```

Use the connection URI provided by your PostgreSQL host. For Supabase on hosts without IPv6 connectivity, use the connection information from the **Session pooler** in the Supabase dashboard. Do not substitute a Supabase API key for the PostgreSQL password.

Never commit the populated `.env` file or share private environment variables.

### 3. Prepare the database and run the app

```bash
npm run db:prepare
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The preparation command safely initializes core tables only when the configured database has no SohayDesk tables. It adds the external event cache without deleting existing records. A partially compatible schema needs a reviewed migration. There is no automatic seed of fictional users, posts or event attendance.

Optional: initialize the real skill taxonomy only.

```bash
npm run db:seed
```

### 4. Create an administrator

Register your own account at `/register`. From the trusted server environment, promote your registered account:

```bash
npm run admin:promote -- your-registered-email@example.com --confirm
```

Do not publish administrator credentials or assign the role to an untrusted account.

**Role and identity verification:** configure a separate server-only `IDENTITY_ENCRYPTION_KEY` (generate with `openssl rand -hex 32`) and run `npm run db:prepare`. Members apply for a verified community role after signing in. Authorized reviewers approve identity cards; admins/super moderators appoint eligible staff manually. See [Access, identity verification and staff appointments](ACCESS-AND-VERIFICATION.md) for the full setup, permission matrix, privacy/retention and test commands.

### 5. Enable the optional features

| Environment variable | Purpose |
| --- | --- |
| `IDENTITY_ENCRYPTION_KEY` | Private identity proof encryption (64 hex chars; server-only) |
| `SUPABASE_URL` | Supabase project API URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Storage upload credential |
| `SUPABASE_AVATAR_BUCKET` | Dedicated public profile picture bucket; defaults to `avatars` |
| `SERPAPI_API_KEY` | Optional Google Events discovery |
| `CODEFORCES_SYNC_ENABLED` | Set to `true` to enable worldwide online programming contest sync |
| `CRON_SECRET` | Private secret (32+ characters) for the protected daily sync endpoint |

Avatar uploads are resized and validated on the server, encoded as WebP (maximum 256 × 256 pixels and 60 KiB), and saved under one object path per account. Only the public image URL is retained in the database. Configure the bucket as documented before enabling uploads; existing external avatar URLs are not automatically deleted.

The included `vercel.json` schedules event sync at 02:00 UTC (08:00 Bangladesh time). Admins can also run sync manually. Provider credentials, plan limits, quotas and actual coverage must be checked before deployment.

See [UAP deployment guide](UAP-DEPLOYMENT.md) for complete bucket, database and scheduler setup.

## Project structure

```text
sohaydesk-platform/
├── docs/media/          # README illustration, diagrams, UI screenshots and GIF
├── public/images/       # Credited Bangladesh campus photos
├── scripts/             # Validation, data audit and admin provisioning
├── src/
│   ├── app/             # Next.js pages and API routes
│   ├── components/      # Shared UI elements and campus views
│   ├── context/         # Authentication and theme state
│   ├── data/            # Bangladesh university, district and UAP reference data
│   ├── db/              # Drizzle schema, connection and database preparation
│   ├── hooks/           # Shared record-loading and UI hooks
│   ├── lib/             # Authentication, event sync and image processing
│   └── scripts/         # Database preparation and optional skill seeding
├── .env.example         # Non-secret configuration template
├── drizzle.config.ts    # Database tooling
├── vercel.json          # Event sync schedule
└── package.json         # Dependencies and project commands
```

## Validation and deployment

Run the checks before publishing a change:

```bash
npm run typecheck
npm run data:check
npm run db:schema-check
npm run test:uap
npm run build
```

Then configure production environment variables, prepare the intended database and start the application:

```bash
npm run db:prepare
npm start
```

| Diagnostic | Expected behavior |
| --- | --- |
| `/api/health` | HTTP 200 when the configured database is reachable and the core schema is ready |
| `/campuses` | Reference directory loads independently of the live database |
| `/campuses/uap` | Bundled UAP information and student resource links |
| Protected API endpoints | Unauthorized requests are rejected |
| Missing database configuration | Explicit error state rather than fabricated community activity |

The previous UAP edition passed production build, local PostgreSQL-compatible database preparation, event moderation and image compression checks. The documentation demo uses the actual local frontend. A live Supabase Storage upload, paid provider sync and production database connection require the owner's real configuration and staging validation. See [validation notes](VALIDATION.md).

> **Existing deployment:** Back up your database before any migration. Review the original legacy data with `npm run audit:legacy-data` and inspect flagged records before changing anything. Do not run `db:push` or destructive resets against existing records without reviewing the migration. The database preparation command is the supported setup path for the separately managed event cache.

For connection errors and record-loading problems, read [database troubleshooting](DEPLOYMENT-FIX.md).

## Data and trust

- The bundled university list is sourced from [Wikipedia's list of universities in Bangladesh](https://en.wikipedia.org/wiki/List_of_universities_in_Bangladesh), with UGC reference links and clearly labelled affiliated/proposed institutions.
- UAP announcements link to official pages. Historical events are not advertised as upcoming events; external registration and fees must be confirmed with the organizer.
- Real campus photographs include attribution and source links. Documentation's 3D art is a conceptual illustration, not photographic evidence.
- User-created profiles, institutions, posts, and claimed skills are not independently verified merely because they appear in the platform.
- Moderator reviews and task-completion records are separate from formal academic credentials.
- No fictional accounts, fake engagement, fabricated partner logos, test event records or real payment processing are included in the new reference dataset.

Read [DATA-SOURCES.md](DATA-SOURCES.md) for the provenance, dates, image licenses and source URLs.

## Development roadmap

The Bangladesh/UAP edition is a working development foundation, not a claim of completed production readiness.

- Expand focused campus hubs beyond UAP and maintain reliable source reviews.
- Strengthen email confirmation, password reset, abuse prevention and session revocation.
- Add documented student and organization verification, robust consent and data-retention processes.
- Validate live event provider coverage, Storage upload behavior and database access in staging.
- Strengthen moderator evidence workflows, automated regression tests, database backups and operational monitoring.
- Improve search performance and accessibility as usage grows.

## Documentation and credits

| Guide | Purpose |
| --- | --- |
| [UAP-DEPLOYMENT.md](UAP-DEPLOYMENT.md) | UAP edition, Supabase avatars, event sync, deployment |
| [DEPLOYMENT-FIX.md](DEPLOYMENT-FIX.md) | Database connection, schema and record loading troubleshooting |
| [DATA-SOURCES.md](DATA-SOURCES.md) | Reference-data sources, provenance and campus photo attribution |
| [VALIDATION.md](VALIDATION.md) | Completed checks and remaining validation limits |
| [UNSLOP-CHANGES.md](UNSLOP-CHANGES.md) | Earlier interface refresh and attribution |
| [Media notes](docs/media/README.md) | Documentation visuals and screenshot provenance |

The interface refresh drew on the [unslop](https://github.com/heydamir/unslop) workflow, credited to Damir Sokolovsky under CC BY 4.0. Original campus photographs retain their respective licenses; see the data source notes. SohayDesk does not imply endorsement by UAP, UGC or any external provider.

### Contributing

Ideas, bug reports and carefully reviewed improvements are welcome through the repository's issue or pull request workflow, where enabled. Include reproduction steps, avoid committing credentials or private records, and cite sources for reference-data changes. A project-wide license has not been specified in this package; consult the repository owner about reuse and redistribution.

## বাংলায় সংক্ষেপে

SohayDesk হলো বাংলাদেশের শিক্ষার্থী, পেশাজীবী ও বিভিন্ন কমিউনিটির জন্য একটি collaboration platform। কেউ কোনো কাজে সাহায্য চাইলে এখানে request দিতে পারে, প্রয়োজনীয় skill আছে এমন মানুষ বা team খুঁজতে পারে এবং কাজের progress track করতে পারে। কাজ যাচাই হওয়ার পর অবদানকারীর merit points ও XP record হয়।

এখন আমরা প্রথমে UAP-এর জন্য বিশেষ campus hub তৈরি করছি, যাতে official notice, student portal, news এবং event information এক জায়গায় সহজে পাওয়া যায়। পাশাপাশি বাংলাদেশের বিশ্ববিদ্যালয়গুলোর searchable directory আছে। পরবর্তীতে অন্য বিশ্ববিদ্যালয়গুলোর জন্যও বিস্তারিত campus hub তৈরি করা যাবে।

প্রকল্পের মূল লক্ষ্য: **বাস্তব সমস্যা → সঠিক মানুষ → একসঙ্গে কাজ → যাচাই করা অবদান।**

---

<div align="center">

**SohayDesk — built for collaboration across Bangladesh.**

[Return to top](#sohaydesk)

</div>
