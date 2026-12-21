const TRACKING_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "fbclid",
  "gclid",
  "igshid",
  "mc_cid",
  "mc_eid",
  "ref",
];

/**
 * Strips common Markdown syntax down to a clean plain-text summary suitable
 * for the existing single-line card descriptions on /links.
 */
export function markdownToPlainSummary(
  markdown: string,
  maxLength = 280
): string {
  const cleaned = markdown
    // Remove fenced code blocks entirely
    .replace(/```[\s\S]*?```/g, " ")
    // Replace markdown images with alt text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    // Replace markdown links with visible label
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    // Remove inline code backticks
    .replace(/`([^`]+)`/g, "$1")
    // Remove heading markers, blockquotes, list markers, and horizontal rules
    .replace(/^\s{0,3}(?:#{1,6}\s+|>\s*|[-*+]\s+|\d+\.\s+|---+|\*\*\*+)/gm, "")
    // Strip emphasis markers
    .replace(/(\*\*|__|\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    // Strip any raw HTML tags
    .replace(/<[^>]+>/g, " ")
    // Collapse whitespace
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const boundary = lastSpace > maxLength * 0.6 ? lastSpace : sliced.length;
  return `${sliced.slice(0, boundary).trimEnd()}…`;
}

/**
 * Normalizes URLs for duplicate detection so `https://www.example.com/`,
 * `https://example.com?utm_source=x`, and `github.com/org/repo.git` match.
 */
export function normalizeLinkUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl.trim());
  parsed.hash = "";
  parsed.hostname = parsed.hostname.toLowerCase().replace(/^www\./, "");

  for (const param of TRACKING_PARAMS) {
    parsed.searchParams.delete(param);
  }
  parsed.searchParams.sort();

  let pathname = parsed.pathname.replace(/\/+$/, "") || "/";
  if (parsed.hostname === "github.com" && pathname.endsWith(".git")) {
    pathname = pathname.slice(0, -4);
  }
  parsed.pathname = pathname;

  const normalized = parsed.toString();
  return pathname === "/" && !parsed.search
    ? normalized.replace(/\/$/, "")
    : normalized;
}

/**
 * Generates an ID matching `idSchema` (`/^[a-z0-9-]+$/`, max 100 chars).
 */
export function createSafeId(prefix: string, hint?: string): string {
  const basePrefix = prefix
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
  const slug = (hint ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const suffix = `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
  const raw = slug ? `${basePrefix}-${slug}-${suffix}` : `${basePrefix}-${suffix}`;
  return raw.slice(0, 100).replace(/-+$/g, "");
}

export function extractTitleFromUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const segments = parsed.pathname
      .split("/")
      .map((s) => s.replace(/\.git$/i, "").trim())
      .filter(Boolean);
    if (parsed.hostname.includes("github.com") && segments.length >= 2) {
      return `${segments[0]}/${segments[1]}`;
    }
    const last = segments[segments.length - 1];
    if (last && last.length <= 60) {
      return decodeURIComponent(last).replace(/[-_]+/g, " ");
    }
    return parsed.hostname.replace(/^www\./i, "");
  } catch {
    return rawUrl.slice(0, 80);
  }
}

export function extractKeywordFromUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (host.includes("github.com")) return "repository";
    if (host.includes("youtube.com") || host.includes("youtu.be")) return "video";
    if (host.includes("docs.") || parsed.pathname.includes("/docs")) {
      return "documentation";
    }
    if (host.includes("medium.com") || host.includes("dev.to") || host.includes("hashnode.com")) {
      return "blog";
    }
    const label = host.split(".")[0]?.replace(/[^a-z0-9-]/g, "");
    return label && label.length >= 2 ? label.slice(0, 40) : "resource";
  } catch {
    return "resource";
  }
}
