import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getRequestSession,
  hasValidCsrf,
  isSameOrigin,
} from "@/lib/admin/auth";
import {
  CONTENT_SCHEMAS,
  type ContentSection,
  type LinkCollectionInput,
} from "@/lib/content/schemas";
import { writeContentFile } from "@/lib/content/store";
import { syncLinksCache } from "@/lib/links/store";

export const runtime = "nodejs";

const CONTENT_FILES: Record<ContentSection, string> = {
  trajectory: "content/trajectory.json",
  projects: "content/projects.json",
  links: "content/links.json",
  certifications: "content/certifications.json",
  communityNotes: "content/community-notes.json",
};

function isContentSection(value: unknown): value is ContentSection {
  return typeof value === "string" && value in CONTENT_SCHEMAS;
}

export async function POST(request: NextRequest) {
  const auth = await getRequestSession(request);

  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  if (!isSameOrigin(request) || !hasValidCsrf(request, auth.session)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  if (Number(request.headers.get("content-length") ?? 0) > 1_000_000) {
    return NextResponse.json({ ok: false, error: "Content is too large." }, { status: 413 });
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > 1_000_000) {
    return NextResponse.json({ ok: false, error: "Content is too large." }, { status: 413 });
  }
  const body = (() => {
    try { return JSON.parse(rawBody); } catch { return null; }
  })() as {
    section?: unknown;
    data?: unknown;
  } | null;

  if (!body || !isContentSection(body.section)) {
    return NextResponse.json(
      { ok: false, error: "Unknown content section." },
      { status: 400 }
    );
  }

  const parsed = CONTENT_SCHEMAS[body.section].safeParse(body.data);

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid content.",
      },
      { status: 400 }
    );
  }

  const identifiers = parsed.data.map((item) =>
    "slug" in item ? item.slug : item.id
  );

  if (new Set(identifiers).size !== identifiers.length) {
    return NextResponse.json(
      { ok: false, error: "Duplicate identifiers are not allowed." },
      { status: 400 }
    );
  }

  if (body.section === "links") {
    const linkIds = (parsed.data as LinkCollectionInput[]).flatMap((collection) =>
      collection.links.map((link) => link.id)
    );
    if (new Set(linkIds).size !== linkIds.length) {
      return NextResponse.json(
        { ok: false, error: "Duplicate link identifiers are not allowed." },
        { status: 400 }
      );
    }
  }

  try {
    await writeContentFile(
      CONTENT_FILES[body.section],
      `${JSON.stringify(parsed.data, null, 2)}\n`,
      `content(${body.section}): publish from admin`
    );
    if (body.section === "links") {
      await syncLinksCache(parsed.data as LinkCollectionInput[]);
    }
    const paths: Record<ContentSection, string[]> = {
      trajectory: ["/"],
      projects: ["/", "/projects", "/projects/[slug]", "/sitemap.xml"],
      links: ["/links", "/sitemap.xml"],
      certifications: ["/certifications", "/sitemap.xml"],
      communityNotes: ["/community-notes", "/sitemap.xml"],
    };
    for (const path of paths[body.section]) revalidatePath(path);
    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[admin] content publish failed:", error);
    return NextResponse.json(
      { ok: false, error: "Publishing failed. Check the server logs." },
      { status: 502 }
    );
  }
}
