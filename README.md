# SohayDesk

**SohayDesk** is a centralized community collaboration, peer support, campus events, and merit-based skill platform built with **Next.js**, **Drizzle ORM**, and **PostgreSQL**.

*Help. Earn. Level Up.*

## Features

- **Categorized Posts:** Forum discussions, Help Requests (paid & unpaid), and Achievement posts.
- **No-Comment Moderation Flow:** Clean engagement with Upvote/Downvote reactions and view tracking, plus an Admin approval queue.
- **Merit & Ranking System:** Freelance-style user profiles with points, ranks, leaderboards, and achievements.
- **University Events & Skills Hub:** Discover and self-enroll in campus events and career-oriented certificate programs.
- **Tasks, Teams & Applications:** Collaborate in teams, apply for tasks, and track application statuses.
- **AI Match:** Smart matching to connect users with relevant help requests, tasks, and peers.
- **Admin Panel:** Approve/edit posts, manage events, partners, and user scoring.

## Tech Stack

- **Framework:** Next.js (App Router, TypeScript)
- **Database:** PostgreSQL
- **ORM:** Drizzle ORM (`drizzle-kit`)
- **Styling:** Tailwind CSS

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (or `.env.local`) and fill in your database and auth credentials:
   ```bash
   cp .env.example .env
   ```

3. **Push database schema:**
   ```bash
   npx drizzle-kit push
   ```

4. **Seed the database (optional):**
   ```bash
   npx tsx src/scripts/seed.ts
   ```

5. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Pre-Deployment Checklist

- Replace any placeholder secrets in `.env` with strong values.
- Review or disable demo-only auth endpoints (such as `/api/auth/demo-switch`) before deploying to production.
- Configure media size/duration limits for production storage.

## Interface refresh

The UI was refreshed using the [unslop](https://github.com/heydamir/unslop)
workflow by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), licensed
under CC BY 4.0. See [UNSLOP-CHANGES.md](UNSLOP-CHANGES.md) for the scope
and validation notes. The project still uses its original Next.js, Tailwind,
Drizzle and PostgreSQL architecture.

A lockfile is included; use `npm ci` for a repeatable dependency install.
