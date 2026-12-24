# VideoFabrica

One page. What this project is, what has been decided, where things are. Keep it at one page: if it grows, something under it wants its own folder.

## What this is

VideoFabrica is a Spec-Driven Company project on a Next.js and Convex stack: Next.js App Router with TypeScript and Tailwind CSS, Convex for the database and server functions, Vitest for tests, ESLint and Prettier for the check, with Vercel as the deployment target. No product requirements are written yet; this setup is the spec.

Working means: `pnpm dev` serves the project page at http://localhost:3000, `/admin` shows this page, the journal with its decisions and the last check result behind the admin password, and `pnpm check` runs the formatter check, the linter, the type check and the tests in that order and is green.

## Decisions

Decisions live in [journal.md](journal.md), newest first, each with a stable name. The ones that shape everything else:

- ⚖️ convex-wired-not-logged-in — Convex is installed and wired, but its login and deployment are left to the human.
- ⚖️ adopt-spec-driven-company — The truth lives in docs, agents execute, status is visible.

## Where things are

- `docs/` — the truth: this page, the journal, one file per zone, and `refs.md` where references were gathered.
- `AGENTS.md` — the rules every agent reads first. Its Stack section says what the project is made of, how to check it and how to run it.
- `src/` — the Next.js App Router app: pages in `src/app/` (project page, `/login`, `/logout`, `/admin`), the Convex client provider in `src/app/ConvexClientProvider.tsx`, the request-level admin check in `src/proxy.ts`, and the auth, docs and report helpers in `src/lib/`.
- `convex/` — `schema.ts` with no tables yet; server functions come after the Convex login.
- `scripts/check.mjs` — the `pnpm check` runner: formatter check, linter, type check, tests, over the files git tracks; it writes its result to the ignored file `.check-result.json`, which `/admin` shows.
- `tests/admin.test.tsx` — the `/admin` test: no session redirects to `/login?next=...`; basic auth with the admin password passes and the rendered page lists the first decision.
- `.env.local` — the local keys file with `ADMIN_PASSWORD`; never committed. `.env.local.example` lists the variable names, including the Convex variables the CLI writes.
- `public/` — static files, empty for now.

## Zones

One file per zone of the project, each the canon of how that zone works right now.

- none yet

## Status

Where the live status is visible: the admin page at http://localhost:3000/admin shows this page, the journal with its decisions and the result of the last check run; run `pnpm check` to refresh it. Docs describe how things work; they never hold the current numbers.
