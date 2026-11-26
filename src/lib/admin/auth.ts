import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { hasDurableAdminState, stateDelete, stateGet, stateIncrement, stateSet } from "@/lib/admin/state";

export const ADMIN_COOKIE = "__sid_admin";
const SESSION_TTL_SECONDS = 8 * 60 * 60;

export interface AdminSession {
  csrf: string;
  expiresAt: number;
  id: string;
  email: string;
}

/** Admin routing is disabled unless an explicit obscure path is configured. */
export function getAdminPath(): string {
  const configured = process.env.ADMIN_PATH?.trim();
  if (!configured) return "";
  const normalized = configured.replace(/^\/+|\/+$/g, "");
  return /^[A-Za-z0-9_-]{11,100}$/.test(normalized) ? normalized : "";
}

export function isAdminConfigured(): boolean {
  const allowlist = getAdminAllowlist();
  return Boolean(
    getAdminPath() &&
      process.env.ADMIN_PASSWORD_HASH &&
      (getSecret()?.length ?? 0) >= 32 &&
      allowlist.length &&
      (process.env.NODE_ENV !== "production" || hasDurableAdminState())
  );
}

export function getAdminAllowlist(): string[] {
  return (process.env.ADMIN_ALLOWLIST ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
}

export function isAllowedAdmin(email: string): boolean {
  return getAdminAllowlist().includes(email.trim().toLowerCase());
}

export function verifyPassword(password: string): boolean {
  const stored = process.env.ADMIN_PASSWORD_HASH?.replace(/\\\$/g, "$");
  if (!stored) return false;

  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;

  const expected = Buffer.from(hash, "hex");
  const derived = scryptSync(password, salt, expected.length || 64);

  return (
    derived.length === expected.length && timingSafeEqual(derived, expected)
  );
}

function getSecret(): string | null {
  return process.env.ADMIN_SESSION_SECRET?.trim() || null;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export async function createSession(email: string): Promise<{ token: string; session: AdminSession }> {
  const secret = getSecret();
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured.");

  const session: AdminSession = {
    csrf: randomBytes(24).toString("base64url"),
    expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000,
    id: randomBytes(24).toString("base64url"),
    email: email.trim().toLowerCase(),
  };
  await stateSet(`admin:session:${session.id}`, "active", SESSION_TTL_SECONDS);
  const payload = Buffer.from(
    JSON.stringify({ csrf: session.csrf, exp: session.expiresAt, id: session.id, email: session.email })
  ).toString("base64url");

  return { token: `${payload}.${sign(payload, secret)}`, session };
}

export async function verifySession(token: string | undefined): Promise<AdminSession | null> {
  const secret = getSecret();
  if (!secret || !token) return null;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload, secret);
  if (
    expected.length !== signature.length ||
    !timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  ) {
    return null;
  }

  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { csrf?: unknown; exp?: unknown; id?: unknown; email?: unknown };

    if (
      typeof data.csrf !== "string" ||
      typeof data.exp !== "number" ||
      typeof data.id !== "string" ||
      typeof data.email !== "string" ||
      data.exp < Date.now()
    ) {
      return null;
    }

    if (!isAllowedAdmin(data.email) || (await stateGet(`admin:session:${data.id}`)) !== "active") return null;
    return { csrf: data.csrf, expiresAt: data.exp, id: data.id, email: data.email };
  } catch {
    return null;
  }
}

export async function revokeSession(token: string | undefined): Promise<void> {
  if (!token) return;
  const payload = token.split(".")[0];
  if (!payload) return;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { id?: unknown };
    if (typeof data.id === "string") await stateDelete(`admin:session:${data.id}`);
  } catch {
    // Invalid tokens are already rejected by verifySession.
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: true,
    sameSite: "strict" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export async function getPageSession(): Promise<AdminSession | null> {
  const store = await cookies();
  return verifySession(store.get(ADMIN_COOKIE)?.value);
}

export async function getRequestSession(
  request: NextRequest
): Promise<{ session: AdminSession; token: string } | null> {
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const session = await verifySession(token);
  return session && token ? { session, token } : null;
}

export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    const referer = request.headers.get("referer");
    if (!referer) return false;
    try {
      return new URL(referer).origin === request.nextUrl.origin;
    } catch {
      return false;
    }
  }
  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch {
    return false;
  }
}

export function hasValidCsrf(
  request: NextRequest,
  session: AdminSession
): boolean {
  return request.headers.get("x-admin-csrf") === session.csrf;
}

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 5;

function rateLimitKey(ip: string) {
  return `admin:login:${createHmac("sha256", getSecret() ?? "missing")
    .update(ip)
    .digest("hex")}`;
}

export async function isLoginRateLimited(ip: string): Promise<boolean> {
  return Number(await stateGet(rateLimitKey(ip)) ?? "0") >= RATE_LIMIT_MAX_ATTEMPTS;
}

export async function recordLoginFailure(ip: string): Promise<void> {
  await stateIncrement(rateLimitKey(ip), RATE_LIMIT_WINDOW_MS / 1000);
}

export async function clearLoginFailures(ip: string): Promise<void> {
  await stateDelete(rateLimitKey(ip));
}

export function getClientIp(request: NextRequest): string {
  const direct = request.headers.get("x-real-ip");
  if (direct) return direct.trim() || "unknown";
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}
