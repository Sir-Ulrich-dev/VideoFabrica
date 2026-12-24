export const SESSION_COOKIE = "admin_session";
export const SESSION_TTL_MS = 90 * 24 * 60 * 60 * 1000;
export const RENEW_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

const SESSION_MAX_AGE_SECONDS = SESSION_TTL_MS / 1000;
const encoder = new TextEncoder();

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export function safeEqual(left: string, right: string): boolean {
  const leftBytes = encoder.encode(left);
  const rightBytes = encoder.encode(right);
  const length = Math.max(leftBytes.length, rightBytes.length);
  let difference = leftBytes.length ^ rightBytes.length;
  for (let index = 0; index < length; index += 1) {
    difference |= (leftBytes[index] ?? 0) ^ (rightBytes[index] ?? 0);
  }
  return difference === 0;
}

async function sign(password: string, expiresAt: number): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(String(expiresAt)),
  );
  return toHex(signature);
}

export async function createSessionToken(
  password: string,
  now: number = Date.now(),
): Promise<string> {
  const expiresAt = now + SESSION_TTL_MS;
  return `${expiresAt}.${await sign(password, expiresAt)}`;
}

export type SessionState =
  { valid: false } | { valid: true; expiresAt: number; renew: boolean };

export async function verifySessionToken(
  token: string | undefined,
  password: string,
  now: number = Date.now(),
): Promise<SessionState> {
  if (!token) return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };
  const [expiresPart, signature] = parts;
  if (!/^\d+$/.test(expiresPart) || !/^[0-9a-f]{64}$/.test(signature)) {
    return { valid: false };
  }
  const expiresAt = Number(expiresPart);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now) {
    return { valid: false };
  }
  const expected = await sign(password, expiresAt);
  if (!safeEqual(signature, expected)) return { valid: false };
  return {
    valid: true,
    expiresAt,
    renew: expiresAt - now < RENEW_WINDOW_MS,
  };
}

export function isBasicAuthValid(
  header: string | null,
  password: string,
): boolean {
  if (!header) return false;
  const match = /^Basic\s+(\S+)$/i.exec(header.trim());
  if (!match) return false;
  let decoded: string;
  try {
    const binary = atob(match[1]);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    decoded = new TextDecoder().decode(bytes);
  } catch {
    return false;
  }
  const separator = decoded.indexOf(":");
  if (separator === -1) return false;
  return safeEqual(decoded.slice(separator + 1), password);
}

export function safeNextPath(value: string | null | undefined): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return "/admin";
  }
  return value;
}

export function isLocalHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return (
    normalized === "localhost" ||
    normalized === "127.0.0.1" ||
    normalized === "::1" ||
    normalized === "[::1]"
  );
}

export function hostnameFromHostHeader(host: string | null): string {
  if (!host) return "localhost";
  if (host.startsWith("[")) {
    const end = host.indexOf("]");
    return end === -1 ? host : host.slice(0, end + 1);
  }
  return host.split(":")[0] || "localhost";
}

export function sessionCookieOptions(hostname: string) {
  return {
    httpOnly: true,
    secure: !isLocalHostname(hostname),
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
