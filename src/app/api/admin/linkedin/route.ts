import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  getRequestSession,
  hasValidCsrf,
  isSameOrigin,
} from "@/lib/admin/auth";
import {
  isLinkedInShortUrl,
  toLinkedInEmbedUrl,
} from "@/lib/build-in-public";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const auth = await getRequestSession(request);

  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  if (!isSameOrigin(request) || !hasValidCsrf(request, auth.session)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  const rawBody = await request.text();
  const body = (() => {
    try {
      return JSON.parse(rawBody);
    } catch {
      return null;
    }
  })() as { url?: unknown } | null;

  if (
    !body ||
    typeof body.url !== "string" ||
    body.url.length > 500 ||
    !isLinkedInShortUrl(body.url)
  ) {
    return NextResponse.json(
      { ok: false, error: "Paste a LinkedIn post link or embed iframe." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(body.url.trim(), {
      method: "HEAD",
      redirect: "manual",
      cache: "no-store",
    });
    const location = response.headers.get("location");
    const embedUrl = location ? toLinkedInEmbedUrl(location) : null;

    if (!embedUrl) {
      return NextResponse.json(
        { ok: false, error: "Could not resolve that short link to a LinkedIn post." },
        { status: 422 }
      );
    }

    return NextResponse.json(
      { ok: true, embedUrl },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not resolve that short link." },
      { status: 422 }
    );
  }
}
