import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  getRequestSession,
  hasValidCsrf,
  isSameOrigin,
} from "@/lib/admin/auth";
import {
  detectImageType,
  MAX_IMAGE_BYTES,
  safeImageName,
} from "@/lib/admin/upload";
import { writePublicImage } from "@/lib/content/store";

export const runtime = "nodejs";

/**
 * Stores a certificate scan in public/certificates through the same
 * Git publishing path as the content JSON, then returns its site path.
 */
export async function POST(request: NextRequest) {
  const auth = await getRequestSession(request);

  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  if (!isSameOrigin(request) || !hasValidCsrf(request, auth.session)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "Choose an image file." },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Keep the image under 5 MB." },
      { status: 400 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = detectImageType(bytes);

  if (!extension) {
    return NextResponse.json(
      { ok: false, error: "Use a JPG, PNG or WebP image." },
      { status: 400 }
    );
  }

  const relativePath = `public/certificates/${safeImageName(file.name, extension)}`;

  try {
    await writePublicImage(
      relativePath,
      bytes,
      `certifications: upload ${relativePath.split("/").pop()}`
    );
  } catch (error) {
    console.error("[admin] certificate upload failed:", error);
    return NextResponse.json(
      { ok: false, error: "Upload failed. Check the server logs." },
      { status: 502 }
    );
  }

  return NextResponse.json(
    { ok: true, url: relativePath.replace(/^public/, "") },
    { headers: { "Cache-Control": "no-store" } }
  );
}
