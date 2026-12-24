import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  redirect: vi.fn(),
  notFound: vi.fn((): never => {
    throw new Error("NEXT_NOT_FOUND");
  }),
  pathname: "/admin",
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: nav.push,
    replace: nav.replace,
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => nav.pathname,
  redirect: nav.redirect,
  notFound: nav.notFound,
}));

vi.mock("next/link", async () => {
  const { createElement: create } = await import("react");
  return {
    default: ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children?: ReactNode;
    }) => create("a", { href, ...rest }, children),
  };
});

import AdminLayout from "@/app/(admin)/admin/layout";
import AdminTodayPage from "@/app/(admin)/admin/page";
import AdminReviewPage from "@/app/(admin)/admin/review/[number]/page";
import AdminReviewIndexPage from "@/app/(admin)/admin/review/page";
import {
  DEFAULT_REVIEW_NUMBER,
  adjacentVideoNumber,
  findVideo,
  parseVideoNumber,
  reviewHref,
} from "@/app/(admin)/admin/_lib/data";
import {
  LAYOUT_STORAGE_PREFIX,
  parseStoredSizes,
  resizePair,
} from "@/app/(admin)/admin/_lib/resizable";
import AdminStatusPage from "@/app/(system)/admin/status/page";
import { projectSentence } from "@/lib/docs";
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

function reviewProps(number: string) {
  return {
    params: Promise.resolve({ number }),
    searchParams: Promise.resolve({}),
  } as PageProps<"/admin/review/[number]">;
}

describe("admin access", () => {
  it("redirects without a session and passes with basic auth on every admin path", async () => {
    const password = readAdminPassword();
    // Next.js loads .env.local at runtime; mirror that for the proxy under test.
    process.env.ADMIN_PASSWORD = password;

    const authorization = `Basic ${Buffer.from(`admin:${password}`).toString("base64")}`;

    for (const pathname of ["/admin", "/admin/review/142", "/admin/status"]) {
      const anonymous = await proxy(
        new NextRequest(`http://localhost:3000${pathname}`),
      );
      expect(anonymous.status).toBe(307);
      const location = new URL(anonymous.headers.get("location") ?? "");
      expect(location.pathname).toBe("/login");
      expect(location.searchParams.get("next")).toBe(pathname);

      const authorized = await proxy(
        new NextRequest(`http://localhost:3000${pathname}`, {
          headers: { authorization },
        }),
      );
      expect(authorized.status).toBe(200);
    }
  });
});

describe("/admin", () => {
  beforeEach(() => {
    nav.pathname = "/admin";
    nav.push.mockClear();
    nav.redirect.mockClear();
    nav.notFound.mockClear();
  });

  it("renders Today as the start screen, not the docs status glass", () => {
    const html = renderToStaticMarkup(createElement(AdminTodayPage));
    expect(html).toContain("Требует решения");
    expect(html).toContain("3 ошибки в первых 2 секундах");
    expect(html).toContain("Эфир сегодня");
    expect(html).toContain("Что дальше");
    expect(html).not.toContain('data-testid="decisions"');
  });

  it("wraps screens in the shell with demo note and status link", async () => {
    const password = readAdminPassword();
    process.env.ADMIN_PASSWORD = password;

    const html = renderToStaticMarkup(
      await AdminLayout({
        params: Promise.resolve({}),
        children: createElement("span", null, "содержимое экрана"),
      }),
    );
    expect(html).toContain("VIDEOFABRICA");
    expect(html).toContain("содержимое экрана");
    expect(html).toContain("Демо-режим");
    expect(html).toContain('href="/admin/status"');
    expect(html).toContain("Сегодня");
    expect(html).toContain("Разбор");
  });
});

describe("/admin/review", () => {
  beforeEach(() => {
    nav.pathname = "/admin/review/142";
    nav.push.mockClear();
    nav.redirect.mockClear();
    nav.notFound.mockClear();
  });

  it("redirects the index to the first awaiting video", () => {
    AdminReviewIndexPage();
    expect(nav.redirect).toHaveBeenCalledWith("/admin/review/142");
  });

  it("renders a review for a known video number", async () => {
    const html = renderToStaticMarkup(
      await AdminReviewPage(reviewProps("142")),
    );
    expect(html).toContain("Разбор");
    expect(html).toContain("#142");
    expect(html).toContain("3 ошибки в первых 2 секундах");
    expect(html).toContain("Прогноз");
    expect(html).toContain("Вариант хука");
  });

  it("returns not found for a bad or unknown number", async () => {
    await expect(AdminReviewPage(reviewProps("abc"))).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
    await expect(AdminReviewPage(reviewProps("999"))).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
  });

  it("keeps route helpers and data lookup aligned", () => {
    expect(DEFAULT_REVIEW_NUMBER).toBe(142);
    expect(parseVideoNumber("142")).toBe(142);
    expect(parseVideoNumber("142abc")).toBeNull();
    expect(parseVideoNumber("0")).toBeNull();
    expect(parseVideoNumber("-3")).toBeNull();
    expect(reviewHref(142)).toBe("/admin/review/142");
    expect(findVideo(141)?.format).toBe("Реф-разбор");
    expect(findVideo(999)).toBeUndefined();
    expect(adjacentVideoNumber(142, 1)).toBe(141);
    expect(adjacentVideoNumber(140, 1)).toBe(142);
    expect(adjacentVideoNumber(142, -1)).toBe(140);
  });
});

describe("resizable blocks", () => {
  it("renders splitter handles on Today and Review", async () => {
    const today = renderToStaticMarkup(createElement(AdminTodayPage));
    expect(today.match(/role="separator"/g) ?? []).toHaveLength(4);
    expect(today).toContain('data-layout-group="today:columns"');
    expect(today).toContain('data-splitter="today:left:1"');
    expect(today).toContain('aria-label="Колонки «Сегодня» — ползунок 1"');
    expect(today).toContain('tabindex="0"');

    const review = renderToStaticMarkup(
      await AdminReviewPage(reviewProps("142")),
    );
    expect(review.match(/role="separator"/g) ?? []).toHaveLength(8);
    expect(review).toContain('data-layout-group="review:columns"');
    expect(review).toContain('data-splitter="review:middle:2"');
    expect(review).toContain('aria-label="Колонки разбора — ползунок 1"');
  });

  it("resizePair keeps the pair total and respects minimum sizes", () => {
    const sizes = [0.62, 0.38];
    const minSizes = [520, 300];
    const available = 880;

    const grown = resizePair(sizes, 0, 0.5, minSizes, available);
    expect(grown[0]).toBeCloseTo(1 - 300 / available, 6);
    expect(grown[0] + grown[1]).toBeCloseTo(1, 10);

    const shrunk = resizePair(sizes, 0, -1, minSizes, available);
    expect(shrunk[0]).toBeCloseTo(520 / available, 6);
    expect(shrunk[1]).toBeCloseTo(1 - 520 / available, 6);

    const middle = resizePair([0.3, 0.37, 0.33], 0, 0.05, [230, 260, 250], 880);
    expect(middle[0] + middle[1]).toBeCloseTo(0.67, 10);
    expect(middle[2]).toBe(0.33);

    expect(resizePair(sizes, 5, 0.1, minSizes, available)).toEqual(sizes);
    expect(resizePair(sizes, 0, 0.1, minSizes, 0)).toEqual(sizes);
    expect(resizePair(sizes, 0, Number.NaN, minSizes, available)).toEqual(
      sizes,
    );
  });

  it("accepts only positive stored sizes of the expected length", () => {
    expect(LAYOUT_STORAGE_PREFIX).toBe("vf-layout-v1:");
    expect(parseStoredSizes("[0.62,0.38]", 2)).toEqual([0.62, 0.38]);
    expect(parseStoredSizes("[30,70]", 2)).toBeNull();
    expect(parseStoredSizes("[0.3,0.3]", 2)).toBeNull();
    expect(parseStoredSizes('["a",0.5]', 2)).toBeNull();
    expect(parseStoredSizes("[0.5,0.5]", 3)).toBeNull();
    expect(parseStoredSizes("not json", 2)).toBeNull();
    expect(parseStoredSizes(null, 2)).toBeNull();
  });
});

describe("project README", () => {
  it("reads the summary paragraph under the Russian heading", () => {
    const readme = readFileSync(
      path.join(process.cwd(), "docs/README.md"),
      "utf8",
    );
    expect(readme).toMatch(/^## Что это$/m);
    expect(projectSentence(readme)).toMatch(/^VideoFabrica — /);
  });
});

describe("/admin/status", () => {
  it("keeps the docs status glass and lists the first decision", async () => {
    const password = readAdminPassword();
    process.env.ADMIN_PASSWORD = password;

    const html = renderToStaticMarkup(await AdminStatusPage());
    const decisionsList =
      /<ul[^>]*data-testid="decisions"[^>]*>([\s\S]*?)<\/ul>/.exec(html);
    expect(decisionsList).not.toBeNull();
    expect(decisionsList?.[1]).toContain("adopt-spec-driven-company");
    expect(html).toContain("Статус системы");
    expect(html).toContain('href="/admin"');
  });
});
