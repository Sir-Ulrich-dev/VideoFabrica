import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AdminPage from "@/app/admin/page";
import { proxy } from "@/proxy";

function readAdminPassword(): string {
  const envFile = path.join(process.cwd(), ".env.local");
  if (existsSync(envFile)) {
    for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
      const match = /^\s*ADMIN_PASSWORD\s*=(.*)$/.exec(line);
      if (!match) continue;
      let value = match[1].trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (value.length > 0) return value;
    }
  }
  const fromEnv = process.env.ADMIN_PASSWORD;
  if (fromEnv) return fromEnv;
  throw new Error(
    "ADMIN_PASSWORD is not set: put it in .env.local or export the ADMIN_PASSWORD environment variable.",
  );
}

describe("/admin", () => {
  it("redirects without a session and with basic auth lists the first decision", async () => {
    const password = readAdminPassword();
    // Next.js loads .env.local at runtime; mirror that for the proxy under test.
    process.env.ADMIN_PASSWORD = password;

    const anonymous = await proxy(
      new NextRequest("http://localhost:3000/admin"),
    );
    expect(anonymous.status).toBe(307);
    const location = new URL(anonymous.headers.get("location") ?? "");
    expect(location.pathname).toBe("/login");
    expect(location.searchParams.get("next")).toBe("/admin");

    const authorization = `Basic ${Buffer.from(`admin:${password}`).toString("base64")}`;
    const authorized = await proxy(
      new NextRequest("http://localhost:3000/admin", {
        headers: { authorization },
      }),
    );
    expect(authorized.status).toBe(200);

    const html = renderToStaticMarkup(await AdminPage());
    const decisionsList =
      /<ul[^>]*data-testid="decisions"[^>]*>([\s\S]*?)<\/ul>/.exec(html);
    expect(decisionsList).not.toBeNull();
    expect(decisionsList?.[1]).toContain("adopt-spec-driven-company");
  });
});
