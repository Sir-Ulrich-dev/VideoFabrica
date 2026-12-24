# Journal

Decisions for the admin zone, newest first. Entry format follows [../journal.md](../journal.md).

## 2026-12-24 10:07 · opencode · ⚖️ larger-admin-resizable-blocks · Larger type and resizable functional blocks

**Decided.** The admin chrome is enlarged to the scale of the owner's reference screenshot (ЗАВОД, vibecoding.tech): 15px base text, 12px uppercase panel titles, 21px ticker numbers, 24px forecast metrics, taller rows, header, ticker and panels; outside the phone preview and thumbnail artwork, no chrome text below 10px. Every adjacent pair of functional blocks has a splitter handle: columns and stacked panels on Today, and columns, hooks / stage / player, facts / checklist / forecast and comment / decision / chronology on Review. Handles drag with pointer events, work with arrow keys when focused, reset on double-click, keep per-block minimum sizes and persist sizes per browser in `localStorage` (`vf-layout-v1:*`). The phone preview scales with the stage block. Layout sizes are a browser preference, not company data.

**Rejected.** Asking people to use browser zoom or a page-wide scale transform instead of fixing the type scale. A fixed grid without handles: the owner asked for blocks to change size. Saving layout sizes in Convex or on the account: it is a per-browser view preference. Hiding or clipping blocks after a resize: minimum sizes keep every block reachable and inner lists scroll.

**Owner's words.** "Сделай интерфейс крупнее, функциональные блоки должны иметь возможность менять размеры ползунками. Вот тебе пример интерфейса: image.png"

## 2026-12-24 09:52 · opencode · ⚖️ admin-at-root · The accepted prototype becomes the admin at /admin

**Decided.** The admin glass lives at `/admin`: `/admin` is the start screen Today, `/admin/review/[number]` is Review, and `/admin/review` redirects to #142. The shared shell stays in the admin layout while screens are real routes, so browser navigation, direct links and `F1`/`F2` agree. The old docs/check glass moves to `/admin/status` and stays reachable from the sidebar. `/prototype` is removed. Data is still invented demo data in one module, marked «Демо-режим» on screen; decisions are not saved until Convex is connected. Every `/admin` path stays behind the admin password.

**Rejected.** Keeping `/prototype` next to the real admin: two copies of the same screen drift apart and the temporary public route stays reachable. Keeping the docs glass on `/admin`: the owner asked for the start screen at `/admin`. Connecting Convex or TikTok in this step: the Convex login is an access decision left to the human.

**Owner's words.** "Окей гуд, приступай к реализации. Стартовый экран делай по рауту /admin"

## 2026-12-24 09:38 · opencode · ⚖️ light-terminal-admin · The admin is a light paper terminal built around decisions

**Decided.** The admin glass is an operations desk in the spirit of the Bloomberg Terminal on a light paper theme: warm paper, white hairline panels, a KPI ticker, tabular monospace numbers, colour only as a status signal, amber selection and keycap shortcuts. Interface labels are Russian. The first two screens are Today (decision watchlist, pipeline, today's broadcast, event feed, what next) and Review (hook variants, vertical player, facts, checklist, forecast, comment, decision with rejection reasons). The clickable static prototype lives at `/prototype` in `src/app/prototype/` with mock data, carries "прототип · демо-данные" on screen, and starts with two screens while other sidebar items stay disabled.

**Rejected.** A dark studio theme: the owner asked to keep the base theme light. A card-based marketing dashboard: it hides the decision queue and makes hook variants hard to compare. A plain table or calendar of videos: it shows storage, not the loop from decision to feedback.

**Owner's words.** "Можешь сфокусироваться на информативности и полезности дисплея. Но при этом он должен оставаться интуитивным и понятным. Вдохновись терминалом Блумберга, но пусть остаётся светлая тема базовая."

## 2026-12-24 09:30 · opencode · Brief from the owner

The product is a factory of short vertical videos: varied viral formats from successful references (the owner supplies references later), posted to TikTok first and other short-video networks after, with feedback collected to improve reach with each post. Start: one TikTok account. Two people work in the admin. The source of references is still open. Human involvement has several modes, including choosing the topic and the hook.
