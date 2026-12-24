export type Decision = {
  date: string;
  name: string;
  title: string;
};

export type CheckStep = {
  name: string;
  ok: boolean;
  durationMs: number;
};

export type CheckResult = {
  status: "green" | "red";
  ok: boolean;
  finishedAt: string;
  durationMs: number;
  failedStep: string | null;
  steps: CheckStep[];
};

const SCALE = /⚖\uFE0F?/u;

export function parseDecisions(journal: string): Decision[] {
  const decisions: Decision[] = [];
  for (const rawLine of journal.split(/\r?\n/)) {
    const match = /^##\s+(.+)$/.exec(rawLine.trim());
    if (!match) continue;
    const heading = match[1];
    if (!SCALE.test(heading)) continue;
    const parts = heading.split("·").map((part) => part.trim());
    const date = parts[0] ?? "";
    const badgeIndex = parts.findIndex((part) => SCALE.test(part));
    if (badgeIndex === -1) continue;
    const name = parts[badgeIndex].replace(SCALE, "").trim();
    const title = parts
      .slice(badgeIndex + 1)
      .join(" · ")
      .trim();
    decisions.push({ date, name, title });
  }
  return decisions;
}

export function parseCheckResult(raw: string | null): CheckResult | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const record = data as Record<string, unknown>;
  if (
    typeof record.ok !== "boolean" ||
    typeof record.finishedAt !== "string" ||
    !Array.isArray(record.steps)
  ) {
    return null;
  }
  const steps: CheckStep[] = [];
  for (const entry of record.steps) {
    if (typeof entry !== "object" || entry === null) continue;
    const step = entry as Record<string, unknown>;
    if (typeof step.name !== "string" || typeof step.ok !== "boolean") {
      continue;
    }
    steps.push({
      name: step.name,
      ok: step.ok,
      durationMs: typeof step.durationMs === "number" ? step.durationMs : 0,
    });
  }
  return {
    status: record.ok ? "green" : "red",
    ok: record.ok,
    finishedAt: record.finishedAt,
    durationMs: typeof record.durationMs === "number" ? record.durationMs : 0,
    failedStep:
      typeof record.failedStep === "string" ? record.failedStep : null,
    steps,
  };
}

export function formatTimestamp(iso: string): string {
  return iso
    .replace("T", " ")
    .replace(/\.\d+Z$/, " UTC")
    .replace(/Z$/, " UTC");
}

export function formatDuration(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}
