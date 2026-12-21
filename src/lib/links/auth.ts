import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { stateIncrement } from "@/lib/admin/state";

const RATE_LIMIT_WINDOW_SECONDS = 60;
const RATE_LIMIT_MAX_REQUESTS = 30;

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function configuredTokens(): string[] {
  return (process.env.LINK_INGEST_TOKEN ?? "")
    .split(",")
    .map((token) => token.trim())
    .filter((token) => token.length >= 16);
}

export function isIngestConfigured(): boolean {
  return configuredTokens().length > 0;
}

/**
 * Validates `Authorization: Bearer <token>` against `LINK_INGEST_TOKEN`
 * (supports comma-separated tokens for rotation) using constant-time SHA-256 comparison.
 */
export function verifyIngestToken(request: NextRequest): boolean {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  const provided = match?.[1]?.trim();
  if (!provided) return false;

  const tokens = configuredTokens();
  if (tokens.length === 0) return false;

  const providedHash = sha256(provided);
  let valid = false;
  for (const expected of tokens) {
    const expectedHash = sha256(expected);
    if (timingSafeEqual(providedHash, expectedHash)) {
      valid = true;
    }
  }
  return valid;
}

function allowedOrigins(): string[] {
  return (process.env.ALLOWED_EXTENSION_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

/**
 * Resolves whether an incoming request Origin is allowed under CORS policy.
 * - Requests with NO `Origin` header (e.g. curl/server-to-server) are allowed
 *   at the CORS layer (Bearer auth still guards every request).
 * - Browser / extension origins MUST match `ALLOWED_EXTENSION_ORIGINS` (or
 *   localhost during local development). Wildcard `*` is never emitted.
 */
export function resolveCorsOrigin(request: NextRequest): {
  allowed: boolean;
  origin: string | null;
} {
  const rawOrigin = request.headers.get("origin")?.trim().replace(/\/+$/, "");
  if (!rawOrigin) {
    return { allowed: true, origin: null };
  }

  const allowlist = allowedOrigins();
  if (allowlist.includes(rawOrigin)) {
    return { allowed: true, origin: rawOrigin };
  }

  // Allow same-origin requests (e.g. admin tools / browser tests)
  if (rawOrigin === request.nextUrl.origin) {
    return { allowed: true, origin: rawOrigin };
  }

  // Convenience in local dev: allow localhost origins and extension dev builds
  // ONLY when NODE_ENV is development and no strict allowlist is set.
  if (process.env.NODE_ENV === "development" && allowlist.length === 0) {
    if (
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(rawOrigin) ||
      /^(chrome|moz|safari-web)-extension:\/\/[a-z0-9-]+$/i.test(rawOrigin)
    ) {
      return { allowed: true, origin: rawOrigin };
    }
  }

  return { allowed: false, origin: null };
}

export function buildCorsHeaders(allowedOrigin: string | null): HeadersInit {
  const headers: Record<string, string> = {
    Vary: "Origin",
    "Cache-Control": "no-store",
  };
  if (allowedOrigin) {
    headers["Access-Control-Allow-Origin"] = allowedOrigin;
    headers["Access-Control-Allow-Methods"] = "GET, POST, DELETE, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

export function handleCorsPreflight(request: NextRequest): NextResponse {
  const cors = resolveCorsOrigin(request);
  if (!cors.allowed) {
    return NextResponse.json(
      { ok: false, error: "Origin not allowed." },
      { status: 403, headers: { Vary: "Origin", "Cache-Control": "no-store" } }
    );
  }
  return new NextResponse(null, {
    status: 204,
    headers: buildCorsHeaders(cors.origin),
  });
}

function getClientKey(request: NextRequest): string {
  const ip =
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  const secret = process.env.LINK_INGEST_TOKEN ?? "links-rate-limit";
  return `links:ingest:rl:${createHmac("sha256", secret).update(ip).digest("hex")}`;
}

export async function isIngestRateLimited(
  request: NextRequest
): Promise<boolean> {
  const count = await stateIncrement(getClientKey(request), RATE_LIMIT_WINDOW_SECONDS);
  return count > RATE_LIMIT_MAX_REQUESTS;
}
