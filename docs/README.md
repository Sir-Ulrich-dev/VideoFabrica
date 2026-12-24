# VideoFabrica

One page. What this project is, what has been decided, where things are. Keep it at one page: if it grows, something under it wants its own folder.

## What this is

VideoFabrica is a Spec-Driven Company project on a Next.js and Convex stack: Next.js App Router with TypeScript and Tailwind CSS, Convex for the database and server functions, Vitest for tests, ESLint and Prettier for the check, with Vercel as the deployment target.

The product: a factory of short vertical videos for one TikTok account at first, grown with varied viral formats built from successful references (the owner supplies them later). It publishes, collects feedback and improves reach with each batch. Two people share the loop; human involvement ranges from choosing the topic and hook to approving a ready video. The admin glass is specified in [admin/README.md](admin/README.md).

Working means: `pnpm dev` serves the project page at http://localhost:3000, `/admin` is the admin glass behind the admin password (Today at `/admin`, Review at `/admin/review/[number]`, and the system status glass with this page, the journal and the last check result at `/admin/status`), and `pnpm check` runs the formatter check, the linter, the type check and the tests in that order and is green.

## Decisions

Decisions live in [journal.md](journal.md), newest first, each with a stable name. The ones that shape everything else:

- ⚖️ convex-wired-not-logged-in — Convex is installed and wired, but its login and deployment are left to the human.
- ⚖️ adopt-spec-driven-company — The truth lives in docs, agents execute, status is visible.

Admin decisions live in [admin/journal.md](admin/journal.md): ⚖️ light-terminal-admin (the light terminal frame), ⚖️ admin-at-root (the accepted prototype becomes the admin at `/admin`) and ⚖️ larger-admin-resizable-blocks (larger type and splitter-resizable functional blocks).

## Where things are

- `docs/` — the truth: this page, the journal, one folder per zone with its `README.md` and `journal.md`, and `refs.md` where a zone gathered references.
- `AGENTS.md` — the rules every agent reads first. Its Stack section says what the project is made of, how to check it and how to run it.
- `src/` — the Next.js App Router app: pages in `src/app/` (project page, `/login`, `/logout`, the admin glass at `/admin` and `/admin/review/[number]`, the system status glass at `/admin/status`), the Convex client provider, the request-level admin check in `src/proxy.ts`, and the auth, docs and report helpers in `src/lib/`.
- `convex/` — `schema.ts` with no tables yet; server functions come after the Convex login.
- `scripts/check.mjs` — the `pnpm check` runner: formatter check, linter, type check, tests, over the files git tracks; it writes its result to the ignored file `.check-result.json`, which `/admin/status` shows.
- `tests/admin.test.tsx` — the admin tests: no session redirects to `/login?next=...`, basic auth with the admin password passes, the start screen renders Today, Review renders a video, splitter handles exist and resizing respects minimum sizes, and the status glass lists the first decision.
- `.env.local` — the local keys file with `ADMIN_PASSWORD`; never committed. `.env.local.example` lists the variable names, including the Convex variables the CLI writes.
- `public/` — static files, empty for now.

## Zones

One folder per zone of the project, each the canon of how that zone works right now.

- [admin/](admin/README.md) — the admin glass: purpose, team and modes, visual language, screens, routes, implementation status.

## Status

Where the live status is visible: the system status glass at http://localhost:3000/admin/status shows this page, the journal with its decisions and the result of the last check run; run `pnpm check` to refresh it. Docs describe how things work; they never hold the current numbers. The admin at `/admin` runs on invented demo data and does not save decisions yet; Convex and TikTok are not connected.
