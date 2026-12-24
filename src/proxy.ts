import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  createSessionToken,
  hostnameFromHostHeader,
  isBasicAuthValid,
  sessionCookieOptions,
  verifySessionToken,
} from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    if (request.method === "GET" || request.method === "HEAD") {
      return NextResponse.next();
    }
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const session = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value,
    password,
  );
  const basicValid = isBasicAuthValid(
    request.headers.get("authorization"),
    password,
  );

  if (!session.valid && !basicValid) {
    if (request.method === "GET" || request.method === "HEAD") {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.search = "";
      loginUrl.searchParams.set(
        "next",
        `${request.nextUrl.pathname}${request.nextUrl.search}`,
      );
      return NextResponse.redirect(loginUrl);
    }
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const response = NextResponse.next();
  if (session.valid && !basicValid && session.renew) {
    const host = request.headers.get("host");
    const forwardedHost = request.headers.get("x-forwarded-host");
    const hostname = hostnameFromHostHeader(
      (host ?? forwardedHost)?.split(",")[0]?.trim() ?? null,
    );
    response.cookies.set(
      SESSION_COOKIE,
      await createSessionToken(password),
      sessionCookieOptions(hostname),
    );
  }
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
