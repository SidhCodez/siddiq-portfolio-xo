export type ImageExtension = "jpg" | "png" | "webp";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Sniffs magic bytes; the declared MIME type is not trusted. */
export function detectImageType(bytes: Uint8Array): ImageExtension | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "png";
  }
  const ascii = (start: number) =>
    String.fromCharCode(...bytes.slice(start, start + 4));
  if (ascii(0) === "RIFF" && ascii(8) === "WEBP") return "webp";
  return null;
}

/** Collapses an upload filename to a safe slug and appends a unique suffix. */
export function safeImageName(name: string, ext: ImageExtension): string {
  const base = name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "certificate"}-${Date.now().toString(36)}.${ext}`;
}
