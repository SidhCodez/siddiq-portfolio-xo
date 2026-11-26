import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  getRequestSession,
  hasValidCsrf,
  isSameOrigin,
  revokeSession,
  sessionCookieOptions,
} from "@/lib/admin/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const auth = await getRequestSession(request);
  if (!auth || !hasValidCsrf(request, auth.session)) {
    return NextResponse.json({ ok: false }, { status: auth ? 403 : 401 });
  }
  await revokeSession(auth.token);

  const response = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
  response.cookies.set(ADMIN_COOKIE, "", {
    ...sessionCookieOptions(),
    maxAge: 0,
  });
  return response;
}
