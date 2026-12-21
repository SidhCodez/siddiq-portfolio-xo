import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  buildCorsHeaders,
  handleCorsPreflight,
  isIngestConfigured,
  isIngestRateLimited,
  resolveCorsOrigin,
  verifyIngestToken,
} from "@/lib/links/auth";
import {
  deleteIngestedLink,
  upsertIngestedLink,
} from "@/lib/links/store";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 64_000;

const httpUrl = z
  .string()
  .trim()
  .url()
  .max(2_000)
  .refine((value) => /^https?:\/\//i.test(value), "Must be an http(s) URL.");

const optionalHttpUrl = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  httpUrl.optional()
);

const optionalTrimmed = (max: number) =>
  z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.string().trim().max(max).optional()
  );

const metadataSchema = z
  .object({
    url: httpUrl.optional(),
    collection: optionalTrimmed(200),
    collectionId: optionalTrimmed(100),
    keyword: optionalTrimmed(100),
    description: optionalTrimmed(2_000),
    tags: z
      .array(z.string().trim().min(1).max(60))
      .max(20)
      .optional(),
    source: optionalTrimmed(80),
    iconUrl: optionalHttpUrl,
    savedAt: optionalTrimmed(64),
    updateIfExists: z.boolean().optional(),
  })
  .optional();

/**
 * Accepts structured `{ title, markdown, metadata: { url, ... } }` payloads
 * (as well as flat convenience `url` at the top level).
 */
const ingestPayloadSchema = z
  .object({
    title: optionalTrimmed(200),
    markdown: optionalTrimmed(20_000),
    url: httpUrl.optional(),
    metadata: metadataSchema,
  })
  .superRefine((data, ctx) => {
    if (!data.url && !data.metadata?.url) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["metadata", "url"],
        message: "A valid http(s) URL is required (in metadata.url or url).",
      });
    }
  });

const linkIdParamSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9-]+$/);

function guardRequest(request: NextRequest): {
  error?: NextResponse;
  headers: HeadersInit;
} {
  const cors = resolveCorsOrigin(request);
  if (!cors.allowed) {
    return {
      headers: buildCorsHeaders(null),
      error: NextResponse.json(
        { ok: false, error: "Origin not allowed." },
        { status: 403, headers: buildCorsHeaders(null) }
      ),
    };
  }
  const headers = buildCorsHeaders(cors.origin);

  if (!isIngestConfigured()) {
    return {
      headers,
      error: NextResponse.json(
        { ok: false, error: "Link ingestion is not configured on the server." },
        { status: 503, headers }
      ),
    };
  }

  if (!verifyIngestToken(request)) {
    return {
      headers,
      error: NextResponse.json(
        { ok: false, error: "Unauthorized." },
        { status: 401, headers }
      ),
    };
  }

  return { headers };
}

export function OPTIONS(request: NextRequest) {
  return handleCorsPreflight(request);
}

export async function POST(request: NextRequest) {
  const { error, headers } = guardRequest(request);
  if (error) return error;

  if (await isIngestRateLimited(request)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please slow down." },
      { status: 429, headers }
    );
  }

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Payload is too large." },
      { status: 413, headers }
    );
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Payload is too large." },
      { status: 413, headers }
    );
  }

  const json = (() => {
    try {
      return JSON.parse(rawBody);
    } catch {
      return null;
    }
  })();

  const parsed = ingestPayloadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid payload.",
      },
      { status: 400, headers }
    );
  }

  const meta = parsed.data.metadata ?? {};
  const url = (meta.url ?? parsed.data.url) as string;

  try {
    const result = await upsertIngestedLink({
      url,
      title: parsed.data.title,
      markdown: parsed.data.markdown,
      description: meta.description,
      collection: meta.collection,
      collectionId: meta.collectionId,
      keyword: meta.keyword,
      tags: meta.tags,
      source: meta.source,
      iconUrl: meta.iconUrl,
      savedAt: meta.savedAt,
      updateIfExists: meta.updateIfExists,
    });

    if (!result.duplicate || result.updated) {
      revalidatePath("/links");
      revalidatePath("/sitemap.xml");
    }

    return NextResponse.json(
      { ok: true, ...result },
      { status: result.duplicate ? 200 : 201, headers }
    );
  } catch (err) {
    console.error("[links] ingest failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not save the link. Check server logs." },
      { status: 502, headers }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { error, headers } = guardRequest(request);
  if (error) return error;

  if (await isIngestRateLimited(request)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please slow down." },
      { status: 429, headers }
    );
  }

  const idParam = request.nextUrl.searchParams.get("id");
  const parsedId = linkIdParamSchema.safeParse(idParam);
  if (!parsedId.success) {
    return NextResponse.json(
      { ok: false, error: "Provide a valid link id query parameter." },
      { status: 400, headers }
    );
  }

  try {
    const result = await deleteIngestedLink(parsedId.data);
    if (!result.deleted) {
      return NextResponse.json(
        { ok: false, error: "Link not found." },
        { status: 404, headers }
      );
    }

    revalidatePath("/links");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ ok: true, id: parsedId.data, storage: result.storage }, { status: 200, headers });
  } catch (err) {
    console.error("[links] delete failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not delete the link." },
      { status: 502, headers }
    );
  }
}
