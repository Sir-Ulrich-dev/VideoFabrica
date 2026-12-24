# Admin

The admin glass of VideoFabrica: an operations desk for a short-video factory that grows one TikTok account with two people in the loop. The product summary lives in [../README.md](../README.md), decisions in [journal.md](journal.md), frames in [refs.md](refs.md).

## What the admin is for

The factory makes varied viral formats from successful references, publishes short vertical videos (TikTok first, then other short-video networks), collects feedback and turns it into the next batch. The admin is where a person sees the whole loop in five seconds and makes the few decisions the system cannot make alone.

The main screen is built around decisions, not tables: what waits for a person, what goes live and when, what the numbers say, and what the system suggests next.

## Team and modes

- One TikTok account at the start.
- Two people share the admin; every video shows who took it, and comments mention each other.
- The source of references is still open; the future References screen accepts a link, a file or a description.
- Human involvement is chosen per batch: **Manual** (person writes topic and hook), **My topic** (person sets the topic and picks a hook from suggestions), **Pick from options** (person picks topic and hook from suggestions), **Auto with review** (person approves a ready video), **Autopilot** (later: publishes inside limits on its own). Every video carries its mode as a badge.

## Visual language

- Light paper Bloomberg-style terminal: warm paper background, white panels separated by hairlines, dense rows, no gradients or heavy shadows.
- Colour is a signal only: green done/published/growth, amber waiting/choice, red error/risk, blue information/generation, purple topic. Every status has a word, never colour alone.
- Sans-serif for reading; monospace with tabular digits for numbers, times, IDs and metrics.
- Signature details: KPI ticker under the header, uppercase panel labels, amber bar on the selected row, live dot, keycaps for shortcuts, footer hints for the current screen.
- Each screen has one obvious primary action. Shortcuts speed up people who know them; every path also works with a mouse.
- Interface language is Russian.

## Screens

### Today

Route `/admin`, the start screen.

Header: brand, single account chip, date and time, both people with presence, autopilot state, red Stop button.

KPI ticker: queue, waiting decisions, 24h views, 2s retention, win rate, reviews done today.

Panels:

- **Requires a decision** — the watchlist: filters All / Mine / Urgent, vertical 9:16 thumbnails, hook, format, mode, owner, waiting time, forecast score and one "Разобрать" button.
- **Pipeline** — counts by stage (Ideas, Scripts, Assembly, Review, Queue, Published) and the current bottleneck.
- **Today's broadcast** — publish slots with statuses, warnings, gaps and the account's best window.
- **Event feed** — who accepted or rejected what, publication results, generated variants, failures with an action.
- **What next** — system suggestions with a type tag and one action.

### Review

Route `/admin/review/[number]`; `/admin/review` redirects to the first awaiting video (#142). Opens from a row on Today, prev/next move between videos, back returns to Today.

- Left: hook variants A / B / C with a 2s retention badge; vertical 9:16 player with safe zones, hook overlay and subtitle; timeline with the 0–2s hook segment marked.
- Middle: facts card (topic, format, mode, reference, CTA, duration), pre-publish checklist with warnings, forecast with a view range against the account median and the factors behind it.
- Right: comment from the other person, decision panel (Queue / Rework / Archive) with keycaps, rejection reasons as learning data, the slot hint, and the video chronology (draft, checks, comments, decisions).
- Keyboard: `1`–`3` switch hook variants, `A` / `E` / `R` decide, `Space` plays or pauses, `Esc` returns to Today; `F1` and `F2` switch screens from anywhere.

### Later screens

Not built yet: Broadcast (week grid of slots), Batch (mode and topic/hook wizard), Formats (leaderboard, dossiers, hypotheses), References (library), Autopilot (trust levels, limits, action log). The result card of a published video (retention curve, WIN / normal / FAIL verdict, audience questions, one-line lesson) belongs to the video card.

## Implementation status

- `src/app/(admin)/admin/` — the admin glass at `/admin` behind the existing admin password. `/admin` is Today, `/admin/review/[number]` is Review, `/admin/review` redirects to #142. The shared shell (header, KPI ticker, sidebar, footer, notices, `F1`/`F2`) lives in the admin layout; screens are client components fed by `_lib/data.ts`.
- `src/app/(system)/admin/status/` — the system status glass moved from `/admin`: last check, decisions, `docs/README.md` and `docs/journal.md`. Reachable from the sidebar link «Статус системы» and still behind the admin password.
- `/prototype` is removed: the accepted prototype was promoted to `/admin`.
- Data is still invented demo data, marked «Демо-режим» on screen. Decisions, comments and autopilot actions are not saved yet: decisions show an on-screen «не сохранено» note, and nothing is written to a database. No Convex tables, no publishing, no TikTok API calls.
- Other sidebar items (Batch, Broadcast, Formats, References) are marked as next step and show a notice instead of navigating.
- Access: `src/proxy.ts` guards `/admin` and `/admin/:path*`; without a session every admin path redirects to `/login?next=…`.

## Check

`pnpm check` runs formatting, linting, types and tests. `tests/admin.test.tsx` holds the access rule (redirect to `/login` without a session, basic auth passes on admin paths), the start-screen rule (`/admin` renders Today, not the docs glass), Review rendering and navigation helpers, and the status glass decisions list. Add tests when a rule appears here (access, roles, publishing limits).
