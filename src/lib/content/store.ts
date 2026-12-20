import fs from "node:fs/promises";
import path from "node:path";

const GITHUB_API = "https://api.github.com";

function isGitPublishingConfigured(): boolean {
  return Boolean(process.env.GITHUB_TOKEN && process.env.GITHUB_REPO);
}

function assertContentPath(relativePath: string): void {
  if (!relativePath.startsWith("content/") || relativePath.includes("..")) {
    throw new Error("Invalid content path.");
  }
}

function assertPublicImagePath(relativePath: string): void {
  if (
    !relativePath.startsWith("public/certificates/") ||
    relativePath.includes("..")
  ) {
    throw new Error("Invalid image path.");
  }
}

function githubHeaders(): HeadersInit {
  return {
    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

function githubUrl(relativePath: string): string {
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || "main";
  const encodedPath = relativePath
    .split("/")
    .map(encodeURIComponent)
    .join("/");
  return `${GITHUB_API}/repos/${repo}/contents/${encodedPath}?ref=${branch}`;
}

async function getRemoteSha(relativePath: string): Promise<string | null> {
  const response = await fetch(githubUrl(relativePath), {
    headers: githubHeaders(),
    cache: "no-store",
  });

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`GitHub read failed (${response.status}).`);
  }

  const data = (await response.json()) as { sha?: string };
  return data.sha ?? null;
}

/** Reads a content file: from GitHub when publishing is configured, else local FS. */
export async function readContentFile(relativePath: string): Promise<string> {
  assertContentPath(relativePath);

  if (!isGitPublishingConfigured()) {
    return fs.readFile(path.join(process.cwd(), relativePath), "utf8");
  }

  const response = await fetch(githubUrl(relativePath), {
    headers: githubHeaders(),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`GitHub read failed (${response.status}).`);
  }
  const data = (await response.json()) as { content?: string; encoding?: string };
  if (!data.content) throw new Error("Content file is empty or unreadable.");
  return data.encoding === "base64"
    ? Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf8")
    : data.content;
}

export async function contentFileExists(relativePath: string): Promise<boolean> {
  assertContentPath(relativePath);
  if (isGitPublishingConfigured()) return Boolean(await getRemoteSha(relativePath));
  try {
    await fs.access(path.join(process.cwd(), relativePath));
    return true;
  } catch {
    return false;
  }
}

/**
 * Writes a content file and publishes it.
 *
 * Production uses the GitHub Contents API, so the commit triggers the Vercel
 * rebuild — no manual git or deploy. Local development writes straight to the
 * working tree so the dev server picks the change up immediately.
 */
export async function writeContentFile(
  relativePath: string,
  contents: string,
  message: string
): Promise<void> {
  assertContentPath(relativePath);
  await publishRepoFile(relativePath, Buffer.from(contents, "utf8"), message);
}

/** Same publishing path as content, for uploaded certificate scans. */
export async function writePublicImage(
  relativePath: string,
  bytes: Buffer,
  message: string
): Promise<void> {
  assertPublicImagePath(relativePath);
  await publishRepoFile(relativePath, bytes, message);
}

async function publishRepoFile(
  relativePath: string,
  bytes: Buffer,
  message: string
): Promise<void> {
  if (!isGitPublishingConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Publishing is not configured. Set GITHUB_TOKEN and GITHUB_REPO."
      );
    }

    const absolutePath = path.join(process.cwd(), relativePath);
    await fs.mkdir(path.dirname(absolutePath), { recursive: true });
    await fs.writeFile(absolutePath, bytes);
    return;
  }

  const branch = process.env.GITHUB_BRANCH || "main";
  const sha = await getRemoteSha(relativePath);
  const response = await fetch(
    `${GITHUB_API}/repos/${process.env.GITHUB_REPO}/contents/${relativePath
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`,
    {
      method: "PUT",
      headers: githubHeaders(),
      cache: "no-store",
      body: JSON.stringify({
        message,
        content: bytes.toString("base64"),
        branch,
        ...(sha ? { sha } : {}),
      }),
    }
  );

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `GitHub publish failed (${response.status}): ${detail.slice(0, 200)}`
    );
  }
}

export async function deleteContentFile(
  relativePath: string,
  message: string
): Promise<void> {
  assertContentPath(relativePath);

  if (!isGitPublishingConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Publishing is not configured. Set GITHUB_TOKEN and GITHUB_REPO."
      );
    }

    await fs.rm(path.join(process.cwd(), relativePath), { force: true });
    return;
  }

  const sha = await getRemoteSha(relativePath);
  if (!sha) return;

  const response = await fetch(
    `${GITHUB_API}/repos/${process.env.GITHUB_REPO}/contents/${relativePath
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`,
    {
      method: "DELETE",
      headers: githubHeaders(),
      cache: "no-store",
      body: JSON.stringify({
        message,
        sha,
        branch: process.env.GITHUB_BRANCH || "main",
      }),
    }
  );

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `GitHub delete failed (${response.status}): ${detail.slice(0, 200)}`
    );
  }
}
