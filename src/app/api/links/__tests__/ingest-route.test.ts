import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const revalidateMock = vi.hoisted(() => vi.fn());
const stateStore = vi.hoisted(() => {
  const map = new Map<string, string>();
  const counters = new Map<string, number>();
  return {
    map,
    counters,
    hasDurableAdminState: vi.fn(() => true),
    stateGet: vi.fn(async (key: string) => map.get(key) ?? null),
    stateSet: vi.fn(async (key: string, value: string) => {
      map.set(key, value);
    }),
    stateDelete: vi.fn(async (key: string) => {
      map.delete(key);
    }),
    stateIncrement: vi.fn(async (key: string) => {
      const next = (counters.get(key) ?? 0) + 1;
      counters.set(key, next);
      return next;
    }),
  };
});

vi.mock("next/cache", () => ({ revalidatePath: revalidateMock }));
vi.mock("@/lib/admin/state", () => ({
  hasDurableAdminState: stateStore.hasDurableAdminState,
  stateGet: stateStore.stateGet,
  stateSet: stateStore.stateSet,
  stateDelete: stateStore.stateDelete,
  stateIncrement: stateStore.stateIncrement,
}));

import {
  DELETE as deleteLink,
  OPTIONS as ingestOptions,
  POST as ingestLink,
} from "@/app/api/links/ingest/route";
import {
  GET as listCollections,
  OPTIONS as collectionsOptions,
} from "@/app/api/links/collections/route";
import {
  createSafeId,
  markdownToPlainSummary,
  normalizeLinkUrl,
} from "@/lib/links/markdown";
import { LINKS_REDIS_KEY } from "@/lib/links/store";

const TEST_TOKEN = "super-secret-ingest-token-123456";
const ALLOWED_ORIGIN = "chrome-extension://abcdefghijklmnopabcdefghijklmnop";

function makeRequest(
  url: string,
  init: {
    method?: string;
    token?: string | null;
    origin?: string;
    body?: unknown;
  } = {}
) {
  const headers: Record<string, string> = {};
  if (init.token !== null) {
    headers.authorization = `Bearer ${init.token ?? TEST_TOKEN}`;
  }
  if (init.origin) {
    headers.origin = init.origin;
  }
  if (init.body !== undefined) {
    headers["content-type"] = "application/json";
  }
  return new NextRequest(url, {
    method: init.method ?? "POST",
    headers,
    ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
  });
}

describe("links markdown and URL helpers", () => {
  it("strips markdown syntax and HTML into a concise summary", () => {
    const md =
      "# Heading\n\nCheck out **[Dembrandt](https://dembrandt.com)** for `DESIGN.md`.\n<script>alert(1)</script>";
    const summary = markdownToPlainSummary(md);
    expect(summary).toContain("Dembrandt");
    expect(summary).not.toContain("<script>");
    expect(summary).not.toContain("**");
    expect(summary).not.toContain("[Dembrandt]");
  });

  it("normalizes trailing slashes, www, tracking params, and github .git", () => {
    expect(
      normalizeLinkUrl("https://www.github.com/obra/superpowers.git?utm_source=x#readme")
    ).toBe(normalizeLinkUrl("https://github.com/obra/superpowers/"));
  });

  it("creates idSchema-compliant ids", () => {
    const id = createSafeId("link", "My Awesome Tool! (v2)");
    expect(id).toMatch(/^[a-z0-9-]+$/);
    expect(id.length).toBeLessThanOrEqual(100);
  });
});

describe("extension link ingestion API", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    stateStore.map.clear();
    stateStore.counters.clear();
    process.env.LINK_INGEST_TOKEN = TEST_TOKEN;
    process.env.ALLOWED_EXTENSION_ORIGINS = ALLOWED_ORIGIN;
    delete process.env.GROQ_API_KEY;
    stateStore.hasDurableAdminState.mockReturnValue(true);
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("handles CORS preflight for allowed origins and blocks disallowed origins", () => {
    const okRes = ingestOptions(
      makeRequest("http://localhost/api/links/ingest", {
        method: "OPTIONS",
        token: null,
        origin: ALLOWED_ORIGIN,
      })
    );
    expect(okRes.status).toBe(204);
    expect(okRes.headers.get("access-control-allow-origin")).toBe(ALLOWED_ORIGIN);
    expect(okRes.headers.get("vary")).toBe("Origin");

    const blockedRes = collectionsOptions(
      makeRequest("http://localhost/api/links/collections", {
        method: "OPTIONS",
        token: null,
        origin: "https://evil.example.com",
      })
    );
    expect(blockedRes.status).toBe(403);
    expect(blockedRes.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("rejects missing or invalid Bearer tokens and disallowed CORS origins", async () => {
    const missing = await ingestLink(
      makeRequest("http://localhost/api/links/ingest", {
        token: null,
        origin: ALLOWED_ORIGIN,
        body: { metadata: { url: "https://example.com" } },
      })
    );
    expect(missing.status).toBe(401);

    const wrong = await listCollections(
      makeRequest("http://localhost/api/links/collections", {
        method: "GET",
        token: "wrong-token-value-123456",
        origin: ALLOWED_ORIGIN,
      })
    );
    expect(wrong.status).toBe(401);

    const badOrigin = await ingestLink(
      makeRequest("http://localhost/api/links/ingest", {
        origin: "https://attacker.example.com",
        body: { metadata: { url: "https://example.com" } },
      })
    );
    expect(badOrigin.status).toBe(403);
  });

  it("saves a Markdown bookmark to Redis, deduplicates URLs, and supports undo delete", async () => {
    const createRes = await ingestLink(
      makeRequest("http://localhost/api/links/ingest", {
        origin: ALLOWED_ORIGIN,
        body: {
          title: "Cool New Tool",
          markdown: "A **great** utility for `daily` workflows.",
          metadata: {
            url: "https://cooltool.example.com/?utm_source=twitter",
            collection: "Inbox",
            keyword: "tool",
            tags: ["cli", "productivity"],
            source: "chrome-extension",
          },
        },
      })
    );
    expect(createRes.status).toBe(201);
    expect(createRes.headers.get("access-control-allow-origin")).toBe(ALLOWED_ORIGIN);

    const created = await createRes.json();
    expect(created.ok).toBe(true);
    expect(created.duplicate).toBe(false);
    expect(created.storage).toBe("redis");
    expect(created.collection.title).toBe("Inbox");
    expect(created.link.description).toBe("A great utility for daily workflows.");
    expect(created.link.notes).toContain("**great**");
    expect(stateStore.stateSet).toHaveBeenCalledWith(
      LINKS_REDIS_KEY,
      expect.any(String)
    );
    expect(revalidateMock).toHaveBeenCalledWith("/links");

    // Duplicate URL (with trailing slash & no tracking param) should dedupe
    const dupRes = await ingestLink(
      makeRequest("http://localhost/api/links/ingest", {
        origin: ALLOWED_ORIGIN,
        body: {
          title: "Cool New Tool Duplicate",
          metadata: { url: "https://cooltool.example.com/" },
        },
      })
    );
    expect(dupRes.status).toBe(200);
    const dup = await dupRes.json();
    expect(dup.duplicate).toBe(true);
    expect(dup.updated).toBe(false);

    // Collections endpoint reflects the newly created Inbox collection
    const colRes = await listCollections(
      makeRequest("http://localhost/api/links/collections", {
        method: "GET",
        origin: ALLOWED_ORIGIN,
      })
    );
    expect(colRes.status).toBe(200);
    const colData = await colRes.json();
    expect(
      colData.collections.some((c: { title: string }) => c.title === "Inbox")
    ).toBe(true);

    // Undo delete removes the saved link
    const delRes = await deleteLink(
      makeRequest(
        `http://localhost/api/links/ingest?id=${encodeURIComponent(created.link.id)}`,
        { method: "DELETE", origin: ALLOWED_ORIGIN }
      )
    );
    expect(delRes.status).toBe(200);
    const deleted = await delRes.json();
    expect(deleted.ok).toBe(true);
  });

  it("rejects non-http URLs and enforces rate limiting", async () => {
    const xssRes = await ingestLink(
      makeRequest("http://localhost/api/links/ingest", {
        origin: ALLOWED_ORIGIN,
        body: { metadata: { url: "javascript:alert(1)" } },
      })
    );
    expect(xssRes.status).toBe(400);

    stateStore.stateIncrement.mockResolvedValueOnce(31);
    const limitedRes = await ingestLink(
      makeRequest("http://localhost/api/links/ingest", {
        origin: ALLOWED_ORIGIN,
        body: { metadata: { url: "https://example.com" } },
      })
    );
    expect(limitedRes.status).toBe(429);
  });
});
