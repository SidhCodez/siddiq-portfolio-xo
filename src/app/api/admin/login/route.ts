import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE,
  clearLoginFailures,
  createSession,
  getClientIp,
  isAllowedAdmin,
  isAdminConfigured,
  isLoginRateLimited,
  isSameOrigin,
  recordLoginFailure,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/admin/auth";

export const runtime = "nodejs";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(500),
});

function noStore(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: NextRequest) {
  if (!isAdminConfigured() || !isSameOrigin(request)) {
    return noStore({ ok: false, error: "Invalid credentials." }, 401);
  }

  if (Number(request.headers.get("content-length") ?? 0) > 8_000) {
    return noStore({ ok: false, error: "Invalid credentials." }, 400);
  }

  const ip = getClientIp(request);

  if (await isLoginRateLimited(ip)) {
    return noStore({ ok: false, error: "Invalid credentials." }, 429);
  }

  const rawBody = await request.text();
  const parsed = loginSchema.safeParse((() => {
    try { return JSON.parse(rawBody); } catch { return null; }
  })());

  if (
    !parsed.success ||
    !isAllowedAdmin(parsed.data.email) ||
    !verifyPassword(parsed.data.password)
  ) {
    await recordLoginFailure(ip);
    return noStore({ ok: false, error: "Invalid credentials." }, 401);
  }

  await clearLoginFailures(ip);
  const { token } = await createSession(parsed.data.email);
  const response = noStore({ ok: true });
  response.cookies.set(ADMIN_COOKIE, token, sessionCookieOptions());
  return response;
}
