# Journal

Decisions and why. Append-only, newest entries first. A decision gets a stable name after the ⚖️ sign and three fields: decided, rejected, owner's words. Thinking that is not a decision goes in as a plain entry with a date and the author.

## 2026-12-24 13:12 · opencode · ⚖️ russian-project-readme · Project README in Russian

**Decided.** The project README (`docs/README.md`) is written in Russian. Stable names — decision names, routes, commands, file paths and technology names — stay as they are, and the `/` page reads the first sentence under the Russian heading `## Что это`. Other docs (AGENTS.md, the journals and the admin canon) stay in English for now.

**Rejected.** Translating all docs in the same change: the owner asked for the README only, and the rest of the canon can follow as a separate decision. Adding a second root README for GitHub: the one-page project README in `docs/` stays the single home.

**Owner's words.** "Переведи readme на русский"

## 2026-12-24 09:04 · opencode · ⚖️ convex-wired-not-logged-in · Convex is installed and wired, its login is left to the human

**Decided.** Convex is installed and wired into the Next.js app, but no deployment exists yet. `convex/schema.ts` has no tables, `src/app/ConvexClientProvider.tsx` renders the app without Convex while `NEXT_PUBLIC_CONVEX_URL` is empty, and `.env.local.example` names `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL`. Installed: Convex 1.52.0, marked 18.4.4, Prettier 3.10.3, Vitest 5.1.2. Skipped: the Convex login, the cloud deployment, server functions and their generated types.

**Rejected.** Running the Convex login and creating a cloud deployment for the owner: that touches the owner's account and is an access decision. Writing server functions before a deployment exists: their generated types only appear after a deployment exists.

**Owner's words.** "Do not run the Convex login: it creates a cloud deployment on the human's account, and that is an access decision."

Next, the human runs `npx convex dev` and logs in when the database should go live; the CLI writes `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL` into `.env.local` and generates `convex/_generated/`.

## 2026-12-24 08:58 · opencode · ⚖️ adopt-spec-driven-company · The truth lives in docs, agents execute, status is visible

**Decided.** This project runs as a Spec-Driven Company. Rules live in `AGENTS.md`. The truth lives in `docs/`: this journal for decisions, `README.md` for the one-page summary, one file per zone for how things work. Agents work in branches, write the spec before the code, run the check before every commit, and stop at money, keys, personal data and anything published outside.

**Rejected.** Keeping the truth in chat history and in people's heads. It does not survive a new agent session or a new person.

**Owner's words.** "Set up Spec-Driven Company in this folder with the Next.js and Convex stack."
