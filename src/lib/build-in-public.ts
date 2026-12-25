const LINKEDIN_EMBED_PATH = /^\/embed\/feed\/update\/urn:li:(ugcPost|activity):(\d+)\/?$/;
const LINKEDIN_POST_PATH = /^\/feed\/update\/urn:li:(ugcPost|activity):(\d+)\/?$/;

function parseLinkedInUrl(raw: string): URL | null {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "https:") return null;
    if (url.username || url.password || url.port) return null;
    if (url.hostname !== "www.linkedin.com" && url.hostname !== "linkedin.com") {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

/** Extract the src from a pasted LinkedIn iframe snippet, or use the URL itself. */
export function extractEmbedSource(input: string): string {
  const trimmed = input.trim();
  const iframe = /<iframe\b/i.test(trimmed);
  if (!iframe) return trimmed;
  const match = /\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(trimmed);
  return (match?.[1] ?? match?.[2] ?? match?.[3] ?? "").replace(/&amp;/g, "&").trim();
}

/** Canonical LinkedIn embed URL from an iframe snippet, embed URL or post URL. */
export function toLinkedInEmbedUrl(input: string): string | null {
  if (!input.trim()) return null;
  const url = parseLinkedInUrl(extractEmbedSource(input));
  if (!url) return null;

  const embed = LINKEDIN_EMBED_PATH.exec(url.pathname);
  if (embed) {
    return `https://www.linkedin.com/embed/feed/update/urn:li:${embed[1]}:${embed[2]}?collapsed=1`;
  }

  const post = LINKEDIN_POST_PATH.exec(url.pathname);
  if (post) {
    return `https://www.linkedin.com/embed/feed/update/urn:li:${post[1]}:${post[2]}?collapsed=1`;
  }

  return null;
}

/** Only canonical LinkedIn embed URLs are safe to render in an iframe. */
export function isLinkedInEmbedUrl(value: string): boolean {
  const url = parseLinkedInUrl(value);
  if (!url) return false;
  if (!LINKEDIN_EMBED_PATH.test(url.pathname)) return false;
  return url.search === "" || url.search === "?collapsed=1";
}

/** Public LinkedIn post URL for an embed URL, if it is a LinkedIn embed. */
export function getLinkedInPostUrl(embedUrl: string): string | undefined {
  if (!isLinkedInEmbedUrl(embedUrl)) return undefined;
  const url = parseLinkedInUrl(embedUrl);
  const match = url ? LINKEDIN_EMBED_PATH.exec(url.pathname) : null;
  if (!match) return undefined;
  return `https://www.linkedin.com/feed/update/urn:li:${match[1]}:${match[2]}/`;
}
