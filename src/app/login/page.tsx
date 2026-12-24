import { cookies, headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  createSessionToken,
  hostnameFromHostHeader,
  safeEqual,
  safeNextPath,
  sessionCookieOptions,
} from "@/lib/auth";

async function login(formData: FormData) {
  "use server";
  const password = process.env.ADMIN_PASSWORD;
  if (!password) redirect("/login?error=closed");

  const submitted = String(formData.get("password") ?? "");
  const next = safeNextPath(String(formData.get("next") ?? ""));
  if (!safeEqual(submitted, password)) {
    redirect(`/login?error=wrong&next=${encodeURIComponent(next)}`);
  }

  const token = await createSessionToken(password);
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  const forwardedHost = requestHeaders.get("x-forwarded-host");
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE,
    token,
    sessionCookieOptions(
      hostnameFromHostHeader(
        (host ?? forwardedHost)?.split(",")[0]?.trim() ?? null,
      ),
    ),
  );
  redirect(next);
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const nextParam = Array.isArray(params.next) ? params.next[0] : params.next;
  const errorParam = Array.isArray(params.error)
    ? params.error[0]
    : params.error;
  const next = safeNextPath(nextParam);

  if (!process.env.ADMIN_PASSWORD) {
    return (
      <main className="mx-auto w-full max-w-md px-6 py-16">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="mt-4 font-mono text-sm">closed: set ADMIN_PASSWORD</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-md px-6 py-16">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Enter the admin password to open /admin.
      </p>
      {errorParam ? (
        <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">
          {errorParam === "closed"
            ? "closed: set ADMIN_PASSWORD"
            : "Wrong password. Try again."}
        </p>
      ) : null}
      <form action={login} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={next} />
        <label className="block text-sm font-medium">
          Password
          <input
            className="mt-1 block w-full rounded border border-black/15 bg-transparent px-3 py-2 text-base outline-none focus:border-black/50 dark:border-white/20 dark:focus:border-white/60"
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
        <button
          className="rounded bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
          type="submit"
        >
          Sign in
        </button>
      </form>
      <p className="mt-6 text-sm">
        <Link className="underline" href="/">
          Back to the project page
        </Link>
      </p>
    </main>
  );
}
