import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  buildCorsHeaders,
  handleCorsPreflight,
  isIngestConfigured,
  isIngestRateLimited,
  resolveCorsOrigin,
  verifyIngestToken,
} from "@/lib/links/auth";
import { getLiveLinkCollections } from "@/lib/links/store";

export const runtime = "nodejs";

export function OPTIONS(request: NextRequest) {
  return handleCorsPreflight(request);
}

export async function GET(request: NextRequest) {
  const cors = resolveCorsOrigin(request);
  if (!cors.allowed) {
    return NextResponse.json(
      { ok: false, error: "Origin not allowed." },
      { status: 403, headers: buildCorsHeaders(null) }
    );
  }
  const headers = buildCorsHeaders(cors.origin);

  if (!isIngestConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Link ingestion is not configured on the server." },
      { status: 503, headers }
    );
  }

  if (!verifyIngestToken(request)) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401, headers }
    );
  }

  if (await isIngestRateLimited(request)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please slow down." },
      { status: 429, headers }
    );
  }

  try {
    const collections = await getLiveLinkCollections();
    return NextResponse.json(
      {
        ok: true,
        collections: collections.map((c) => ({
          id: c.id,
          title: c.title,
          description: c.description,
          count: c.links.length,
        })),
      },
      { status: 200, headers }
    );
  } catch (error) {
    console.error("[links] failed to list collections:", error);
    return NextResponse.json(
      { ok: false, error: "Could not load link collections." },
      { status: 502, headers }
    );
  }
}
