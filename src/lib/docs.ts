import { readFile } from "node:fs/promises";
import path from "node:path";

function isMissing(error: unknown): boolean {
  return (error as NodeJS.ErrnoException).code === "ENOENT";
}

export async function readDoc(
  name: "README.md" | "journal.md",
): Promise<string | null> {
  try {
    return await readFile(path.join(process.cwd(), "docs", name), "utf8");
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

export async function readCheckResultFile(): Promise<string | null> {
  try {
    return await readFile(
      path.join(process.cwd(), ".check-result.json"),
      "utf8",
    );
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

export function projectName(readme: string): string {
  const match = /^#\s+(.+)$/m.exec(readme);
  return match ? match[1].trim() : "Project";
}

export function projectSentence(readme: string): string {
  const afterHeading = readme.split(/^##\s+What this is\s*$/m)[1] ?? "";
  const paragraph =
    afterHeading
      .split(/\n\s*\n/)
      .map((part) => part.trim())
      .find((part) => part.length > 0) ?? "";
  const flat = paragraph.replace(/\s+/g, " ");
  const sentence = /^(.+?[.!?])(?:\s|$)/.exec(flat);
  return sentence ? sentence[1] : flat;
}
