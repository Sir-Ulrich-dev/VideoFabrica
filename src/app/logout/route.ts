import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  hostnameFromHostHeader,
  sessionCookieOptions,
} from "@/lib/auth";

export function GET(request: NextRequest) {
  const target = request.nextUrl.clone();
  target.pathname = "/login";
  target.search = "";
  const host = request.headers.get("host");
  const forwardedHost = request.headers.get("x-forwarded-host");
  const hostname = hostnameFromHostHeader(
    (host ?? forwardedHost)?.split(",")[0]?.trim() ?? null,
  );
  const response = NextResponse.redirect(target);
  response.cookies.set(SESSION_COOKIE, "", {
    ...sessionCookieOptions(hostname),
    maxAge: 0,
  });
  return response;
}
