import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const resultFile = path.join(root, ".check-result.json");

function trackedFiles() {
  const output = execFileSync("git", ["ls-files", "-z"], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return output
    .split("\0")
    .filter((file) => file.length > 0 && existsSync(path.join(root, file)));
}

function runPnpm(args) {
  const result = spawnSync("pnpm", ["exec", ...args], {
    cwd: root,
    stdio: "inherit",
  });
  if (result.error) {
    console.error(
      `[check] could not run pnpm exec ${args[0]}: ${result.error.message}`,
    );
    return 1;
  }
  return result.status ?? 1;
}

function seconds(ms) {
  return `${(ms / 1000).toFixed(1)}s`;
}

const startedAt = Date.now();
const steps = [];
let ok = true;
let failedStep = null;

try {
  const files = trackedFiles();
  const eslintFiles = files.filter((file) => /\.(?:[cm]?[jt]sx?)$/.test(file));
  const prettierFiles = files;

  const stepsToRun = [
    {
      name: "format",
      run: () =>
        runPnpm([
          "prettier",
          "--check",
          "--ignore-unknown",
          "--",
          ...prettierFiles,
        ]),
    },
    {
      name: "lint",
      run: () =>
        eslintFiles.length === 0
          ? 0
          : runPnpm(["eslint", "--", ...eslintFiles]),
    },
    {
      name: "types",
      run: () => {
        const typegen = runPnpm(["next", "typegen"]);
        if (typegen !== 0) return typegen;
        return runPnpm(["tsc", "--noEmit"]);
      },
    },
    {
      name: "test",
      run: () => runPnpm(["vitest", "run"]),
    },
  ];

  for (const step of stepsToRun) {
    const stepStartedAt = Date.now();
    console.log(`\n[check] ${step.name}`);
    const status = step.run();
    const durationMs = Date.now() - stepStartedAt;
    const stepOk = status === 0;
    steps.push({ name: step.name, ok: stepOk, durationMs });
    console.log(
      `[check] ${step.name}: ${stepOk ? "ok" : "FAILED"} (${seconds(durationMs)})`,
    );
    if (!stepOk) {
      ok = false;
      failedStep = step.name;
      break;
    }
  }
} catch (error) {
  ok = false;
  failedStep = "setup";
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[check] setup failed: ${message}`);
  steps.push({ name: "setup", ok: false, durationMs: 0 });
}

const result = {
  status: ok ? "green" : "red",
  ok,
  finishedAt: new Date().toISOString(),
  durationMs: Date.now() - startedAt,
  failedStep,
  steps,
};

writeFileSync(resultFile, `${JSON.stringify(result, null, 2)}\n`);
console.log(
  `\n[check] ${result.status} in ${seconds(result.durationMs)} at ${result.finishedAt}`,
);
process.exit(ok ? 0 : 1);
