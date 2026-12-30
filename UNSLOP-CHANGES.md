# SohayDesk interface refresh

## Source and credit

- Original source: https://github.com/ENiGMA-101/sohaydesk-platform
- Source commit: b4d7a6bdb0ba54596c48180672e11697b6467003
- Design workflow: [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky
  ([@heydamir](https://x.com/heydamir)), CC BY 4.0.
- Workflow revision: 86c7e48a902b3ebab404a79489efdf16ae068773

The workflow was applied as a design review and source-level refactor, not as an
automated code converter. The intent is a more deliberate, product-specific
interface; this does not establish or change authorship.

## Design direction

- **Product**: a Bangladesh campus and community collaboration workspace.
- **Character**: practical, attentive, collegiate.
- **World**: an academic workspace, neutral paper and ink with a quiet blue accent.
- **Moments**: live community opportunities in the landing preview and a
  contribution-focused feed.
- **Signature**: the existing SohayDesk convergence emblem and a small
  opportunity/status marker.

## Audit and changes

| Area | Before | After |
|---|---|---|
| Spacing | Irregular small gaps and dense mixed padding | More consistent 4px-scale spacing and navigation rows |
| Color | Ambient blur, multi-hue gradients and high-color surfaces | Neutral surface palette, restrained brand accent, semantic state colors |
| Icons | Decorative sparkles and emoji labels | Existing Lucide line icons and text labels |
| Copy | Greeting banner, repeated promotional wording, unsupported headline figures | Specific workspace copy, actionable headings, real feed data or clear empty states |
| Typography | Overly heavy headings, uppercase tracked micro-labels | More readable labels, lighter headline hierarchy, tabular numbers |
| Layout | Centered marketing hero and repeated decorative cards | Split hero, working feed preview and a more usable navigation shell |
| Details | Excessive shadows, pills and colored highlights | Flat surfaces, quiet borders, shared radii and keyboard focus states |
| Visuals | Decorative ambient gradient | Product preview based on existing data and routes, with an empty-data alternative |
| Motion | Hover scaling and pulsing notifications | Static status indicators, restrained hover feedback, reduced-motion support |

The core features, route paths, backend API implementation, database schema,
authentication implementation and seed scripts are unchanged. The existing
English/Bangla controls and light/dark control are retained. Package identity was
renamed from the generic starter name and a reproducible npm lockfile is included.

## Validation and limitations

- TypeScript type check: passed.
- Next.js production build: passed with local test environment variables.
- ESLint: the original project and the refreshed version both produced the
  same 22 errors and 29 warnings during comparison (mainly existing React hook
  and image-related rules). This UI refresh does not purport to fix all of them.
- Browser smoke test: eight principal routes returned HTTP 200 with mocked API
  responses and no uncaught page errors. Desktop 1440px and mobile 390px
  landing, dashboard and login were checked; no horizontal overflow remained.
  The dark mode toggle was also tested.
- Live database integration, real authentication, and write workflows require
  a configured PostgreSQL database, and were not tested with live credentials.
- The original demo-switch endpoint must be disabled or properly secured before
  deploying to production; this UI refresh does not change authorization logic.
- Existing remote image URLs remain in the project; a fallback was added in the
  recommended talent widget for inaccessible avatars.

## Run locally

```bash
npm ci
cp .env.example .env
# Set DATABASE_URL, JWT_SECRET and SESSION_SECRET to your own values.
npx drizzle-kit push
npx tsx src/scripts/seed.ts
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed.
Open http://localhost:3000.
