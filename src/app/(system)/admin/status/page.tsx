import { marked } from "marked";
import Link from "next/link";
import { readCheckResultFile, readDoc } from "@/lib/docs";
import {
  formatDuration,
  formatTimestamp,
  parseCheckResult,
  parseDecisions,
} from "@/lib/report";

export const dynamic = "force-dynamic";

export default async function AdminStatusPage() {
  if (!process.env.ADMIN_PASSWORD) {
    return (
      <main className="mx-auto w-full max-w-3xl px-6 py-12">
        <h1 className="text-2xl font-semibold">Admin</h1>
        <p className="mt-4 font-mono text-sm">closed: set ADMIN_PASSWORD</p>
      </main>
    );
  }

  const [readme, journal, checkRaw] = await Promise.all([
    readDoc("README.md"),
    readDoc("journal.md"),
    readCheckResultFile(),
  ]);

  const readmeHtml = readme === null ? null : await marked.parse(readme);
  const journalHtml = journal === null ? null : await marked.parse(journal);
  const decisions = parseDecisions(journal ?? "");
  const check = parseCheckResult(checkRaw);

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      <header className="mb-10 flex items-center justify-between gap-4 border-b border-black/10 pb-4 dark:border-white/15">
        <h1 className="text-2xl font-semibold">Статус системы</h1>
        <nav className="flex gap-5 text-sm">
          <Link className="underline" href="/admin">
            Пульт
          </Link>
          <Link className="underline" href="/">
            Home
          </Link>
          <a className="underline" href="/logout">
            Log out
          </a>
        </nav>
      </header>

      <section className="mb-12" aria-labelledby="check-heading">
        <h2 id="check-heading" className="mb-3 text-xl font-semibold">
          Last check
        </h2>
        <div data-testid="check-result">
          {check === null ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              No check result yet. Run <code>pnpm check</code> to write one.
            </p>
          ) : (
            <div className="rounded border border-black/10 p-4 text-sm dark:border-white/15">
              <p className="flex flex-wrap items-center gap-2 font-medium">
                <span
                  className={
                    check.ok
                      ? "rounded bg-green-600 px-2 py-0.5 text-xs font-semibold text-white"
                      : "rounded bg-red-600 px-2 py-0.5 text-xs font-semibold text-white"
                  }
                >
                  {check.status}
                </span>
                <span>{formatTimestamp(check.finishedAt)}</span>
                <span className="text-zinc-600 dark:text-zinc-400">
                  ({formatDuration(check.durationMs)})
                </span>
              </p>
              {check.steps.length > 0 ? (
                <ul className="mt-3 space-y-1">
                  {check.steps.map((step) => (
                    <li key={step.name} className="flex justify-between gap-4">
                      <span>
                        {step.ok ? "ok" : "failed"} · {step.name}
                      </span>
                      <span className="text-zinc-600 dark:text-zinc-400">
                        {formatDuration(step.durationMs)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {check.failedStep ? (
                <p className="mt-2 text-red-600 dark:text-red-400">
                  Failed step: {check.failedStep}
                </p>
              ) : null}
            </div>
          )}
        </div>
      </section>

      <section className="mb-12" aria-labelledby="decisions-heading">
        <h2 id="decisions-heading" className="mb-3 text-xl font-semibold">
          Decisions
        </h2>
        <ul data-testid="decisions" className="space-y-3">
          {decisions.map((decision) => (
            <li
              key={`${decision.date}-${decision.name}`}
              className="rounded border border-black/10 p-4 dark:border-white/15"
            >
              <p className="font-mono text-sm font-semibold">{decision.name}</p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                <span>{decision.date}</span>
                {decision.title ? <span> · {decision.title}</span> : null}
              </p>
            </li>
          ))}
        </ul>
        {decisions.length === 0 ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No decisions in the journal yet.
          </p>
        ) : null}
      </section>

      <section className="mb-12" aria-labelledby="readme-heading">
        <h2 id="readme-heading" className="mb-3 text-xl font-semibold">
          docs/README.md
        </h2>
        {readmeHtml === null ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            docs/README.md is missing.
          </p>
        ) : (
          <article
            className="doc"
            dangerouslySetInnerHTML={{ __html: readmeHtml }}
          />
        )}
      </section>

      <section className="mb-12" aria-labelledby="journal-heading">
        <h2 id="journal-heading" className="mb-3 text-xl font-semibold">
          docs/journal.md
        </h2>
        {journalHtml === null ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            docs/journal.md is missing.
          </p>
        ) : (
          <article
            className="doc"
            dangerouslySetInnerHTML={{ __html: journalHtml }}
          />
        )}
      </section>
    </main>
  );
}
