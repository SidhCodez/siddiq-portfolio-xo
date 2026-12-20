import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import matter from "gray-matter";
import {
  getRequestSession,
  hasValidCsrf,
  isSameOrigin,
} from "@/lib/admin/auth";
import { blogPostInputSchema } from "@/lib/content/schemas";
import { contentFileExists, deleteContentFile, readContentFile, writeContentFile } from "@/lib/content/store";

export const runtime = "nodejs";

const SLUG_PATTERN = /^[a-z0-9-]+$/;

export async function POST(request: NextRequest) {
  const auth = await getRequestSession(request);

  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  if (!isSameOrigin(request) || !hasValidCsrf(request, auth.session)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  if (Number(request.headers.get("content-length") ?? 0) > 300_000) {
    return NextResponse.json({ ok: false, error: "Post is too large." }, { status: 413 });
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > 300_000) {
    return NextResponse.json({ ok: false, error: "Post is too large." }, { status: 413 });
  }
  const body = (() => {
    try { return JSON.parse(rawBody); } catch { return null; }
  })() as {
    action?: unknown;
    post?: unknown;
    slug?: unknown;
    originalSlug?: unknown;
    slugs?: unknown;
  } | null;

  try {
    if (body?.action === "delete") {
      if (typeof body.slug !== "string" || !SLUG_PATTERN.test(body.slug)) {
        return NextResponse.json(
          { ok: false, error: "Invalid slug." },
          { status: 400 }
        );
      }

      await deleteContentFile(
        `content/blog/${body.slug}.mdx`,
        `content(blog): delete ${body.slug}`
      );
      revalidatePath("/blog");
      revalidatePath("/blog/[slug]", "page");
      revalidatePath("/sitemap.xml");
      return NextResponse.json({ ok: true });
    }

    if (body?.action === "reorder") {
      const slugs = body.slugs;
      if (
        !Array.isArray(slugs) ||
        slugs.length === 0 ||
        slugs.length > 500 ||
        !slugs.every((slug): slug is string => typeof slug === "string" && SLUG_PATTERN.test(slug))
      ) {
        return NextResponse.json(
          { ok: false, error: "Invalid post order." },
          { status: 400 }
        );
      }

      for (const [index, slug] of slugs.entries()) {
        const relativePath = `content/blog/${slug}.mdx`;
        if (!(await contentFileExists(relativePath))) {
          return NextResponse.json(
            { ok: false, error: `Blog post "${slug}" no longer exists.` },
            { status: 404 }
          );
        }
        const raw = await readContentFile(relativePath);
        const parsedFile = matter(raw);
        const nextFile = matter.stringify(parsedFile.content, {
          ...parsedFile.data,
          order: index + 1,
        });
        await writeContentFile(
          relativePath,
          nextFile,
          `content(blog): reorder ${slug}`
        );
      }

      revalidatePath("/");
      revalidatePath("/blog");
      revalidatePath("/blog/[slug]", "page");
      revalidatePath("/sitemap.xml");
      return NextResponse.json({ ok: true });
    }

    if (body?.action === "save") {
      const parsed = blogPostInputSchema.safeParse(body.post);

      if (!parsed.success) {
        return NextResponse.json(
          {
            ok: false,
            error: parsed.error.issues[0]?.message ?? "Invalid post.",
          },
          { status: 400 }
        );
      }

      if (/^\s*(?:import|export)\s|<\/?[A-Za-z][^>]*>|\{\s*(?:[A-Za-z_$]|\/\*)|\b(?:javascript|data):/im.test(parsed.data.content)) {
        return NextResponse.json(
          { ok: false, error: "Use Markdown only; JSX, HTML and MDX expressions are not allowed." },
          { status: 400 }
        );
      }

      const relativePath = `content/blog/${parsed.data.slug}.mdx`;
      const exists = await contentFileExists(relativePath);
      if (body.originalSlug === undefined && exists) {
        return NextResponse.json(
          { ok: false, error: "That blog slug is already in use." },
          { status: 409 }
        );
      }
      if (body.originalSlug !== undefined && body.originalSlug !== parsed.data.slug) {
        return NextResponse.json({ ok: false, error: "Blog slugs cannot be changed after publishing." }, { status: 400 });
      }
      if (body.originalSlug !== undefined && !exists) {
        return NextResponse.json({ ok: false, error: "That blog post no longer exists." }, { status: 404 });
      }

      const { content, ...frontmatter } = parsed.data;
      const file = matter.stringify(content, frontmatter);

      await writeContentFile(
        relativePath,
        file,
        `content(blog): publish ${parsed.data.slug}`
      );
      revalidatePath("/blog");
      revalidatePath("/blog/[slug]", "page");
      revalidatePath(`/blog/${parsed.data.slug}`);
      revalidatePath("/sitemap.xml");
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      { ok: false, error: "Unknown action." },
      { status: 400 }
    );
  } catch (error) {
    console.error("[admin] blog publish failed:", error);
    return NextResponse.json(
      { ok: false, error: "Publishing failed. Check the server logs." },
      { status: 502 }
    );
  }
}
