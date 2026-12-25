import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import fs from "node:fs";
import path from "node:path";

const authMocks = vi.hoisted(() => ({
  getRequestSession: vi.fn(),
  hasValidCsrf: vi.fn(),
  isSameOrigin: vi.fn(),
}));
const storeMocks = vi.hoisted(() => ({
  contentFileExists: vi.fn(),
  deleteContentFile: vi.fn(),
  writeContentFile: vi.fn(),
}));

vi.mock("@/lib/admin/auth", () => authMocks);
vi.mock("@/lib/content/store", () => storeMocks);
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { POST as publishContent } from "@/app/api/admin/content/route";
import { POST as publishBlog } from "@/app/api/admin/blog/route";
import { POST as resolveLinkedIn } from "@/app/api/admin/linkedin/route";

function request(url: string, body: unknown) {
  return new NextRequest(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("admin publish routes", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    authMocks.getRequestSession.mockResolvedValue({
      token: "signed-token",
      session: { csrf: "csrf-token", expiresAt: Date.now() + 60_000, id: "id", email: "admin@example.com" },
    });
    authMocks.hasValidCsrf.mockReturnValue(true);
    authMocks.isSameOrigin.mockReturnValue(true);
    storeMocks.contentFileExists.mockResolvedValue(false);
    storeMocks.writeContentFile.mockResolvedValue(undefined);
    storeMocks.deleteContentFile.mockResolvedValue(undefined);
  });

  it("rejects requests without a server-verified session", async () => {
    authMocks.getRequestSession.mockResolvedValue(null);
    const response = await publishContent(
      request("http://localhost/api/admin/content", { section: "trajectory", data: [] })
    );
    expect(response.status).toBe(401);
    expect(storeMocks.writeContentFile).not.toHaveBeenCalled();
  });

  it("requires CSRF validation for content writes", async () => {
    authMocks.hasValidCsrf.mockReturnValue(false);
    const response = await publishContent(
      request("http://localhost/api/admin/content", { section: "trajectory", data: [] })
    );
    expect(response.status).toBe(403);
  });

  it.each([
    ["trajectory", "content/trajectory.json"],
    ["projects", "content/projects.json"],
    ["links", "content/links.json"],
  ])("publishes %s content to its public source file", async (section, target) => {
    const content = JSON.parse(fs.readFileSync(path.join(process.cwd(), target), "utf8"));
    const response = await publishContent(
      request("http://localhost/api/admin/content", { section, data: content })
    );
    expect(response.status).toBe(200);
    expect(storeMocks.writeContentFile).toHaveBeenCalledWith(
      target,
      `${JSON.stringify(content, null, 2)}\n`,
      `content(${section}): publish from admin`
    );
  });

  it("persists manually reordered trajectory entries", async () => {
    const target = "content/trajectory.json";
    const current = JSON.parse(fs.readFileSync(path.join(process.cwd(), target), "utf8")) as { id: string; order: number }[];
    const reordered = [...current].reverse().map((item, order) => ({ ...item, order }));
    const response = await publishContent(
      request("http://localhost/api/admin/content", {
        section: "trajectory",
        data: reordered,
      })
    );
    expect(response.status).toBe(200);
    const published = JSON.parse(storeMocks.writeContentFile.mock.calls[0][1]);
    expect(published.map((item: { id: string }) => item.id)).toEqual(
      reordered.map((item) => item.id)
    );
  });

  it("resolves lnkd.in short links to canonical LinkedIn embeds", async () => {
    const fetchMock = vi.fn(async () => ({
      headers: new Map([
        [
          "location",
          "https://www.linkedin.com/posts/siddiq-dev_friendsofscreatelabs-momswatching-buildinpublic-share-7539975899526656000-S_jH/?utm_source=share",
        ],
      ]),
    }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await resolveLinkedIn(
      request("http://localhost/api/admin/linkedin", {
        url: "https://lnkd.in/p/gKtWAXfU",
      })
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      embedUrl:
        "https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1",
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://lnkd.in/p/gKtWAXfU",
      expect.objectContaining({ method: "HEAD", redirect: "manual" })
    );
  });

  it("publishes create, edit, and delete changes for projects", async () => {
    const sample = {
      slug: "cms-test-project",
      title: "CMS test project",
      subtitle: "Route test",
      category: "UI ARCHITECTURE",
      year: "2026",
      role: "Tester",
      clientOrOrg: "Portfolio CMS",
      displayOrder: 10_000,
      description: "A temporary test item.",
      longDescription: "A temporary test item used for API verification.",
      tags: ["Test"],
      metrics: "TEST",
      githubUrl: "https://github.com/example/test",
      architectureNotes: [],
      keyOutcomes: [],
    };
    const base = JSON.parse(fs.readFileSync("content/projects.json", "utf8")) as typeof sample[];
    const publish = (data: unknown) => publishContent(
      request("http://localhost/api/admin/content", { section: "projects", data })
    );

    expect((await publish([...base, sample])).status).toBe(200);
    expect((await publish([...base, { ...sample, title: "Edited test project" }])).status).toBe(200);
    expect((await publish(base)).status).toBe(200);

    const saved = storeMocks.writeContentFile.mock.calls.map((call) => JSON.parse(call[1]));
    expect(saved[0].some((project: { slug: string }) => project.slug === sample.slug)).toBe(true);
    expect(saved[1].find((project: { slug: string }) => project.slug === sample.slug).title).toBe("Edited test project");
    expect(saved[2].some((project: { slug: string }) => project.slug === sample.slug)).toBe(false);
  });

  it("publishes create, edit, and delete changes for trajectory entries", async () => {
    const base = JSON.parse(fs.readFileSync("content/trajectory.json", "utf8")) as {
      id: string;
      role: string;
      [key: string]: unknown;
    }[];
    const entry = {
      id: "cms-test-trajectory",
      period: "2026",
      role: "Test role",
      organization: "Portfolio CMS",
      description: "Temporary entry for API tests.",
      deliverables: [],
      order: 10_000,
    };
    const publish = (data: unknown) => publishContent(
      request("http://localhost/api/admin/content", { section: "trajectory", data })
    );

    expect((await publish([...base, entry])).status).toBe(200);
    expect((await publish([...base, { ...entry, role: "Edited test role" }])).status).toBe(200);
    expect((await publish(base)).status).toBe(200);

    const saved = storeMocks.writeContentFile.mock.calls.map((call) => JSON.parse(call[1]));
    expect(saved[0].some((item: { id: string }) => item.id === entry.id)).toBe(true);
    expect(saved[1].find((item: { id: string }) => item.id === entry.id).role).toBe("Edited test role");
    expect(saved[2].some((item: { id: string }) => item.id === entry.id)).toBe(false);
  });

  it("publishes create, edit, and delete changes for nested links", async () => {
    const base = JSON.parse(fs.readFileSync("content/links.json", "utf8")) as {
      id: string;
      links: { id: string; title: string }[];
      [key: string]: unknown;
    }[];
    const collection = {
      id: "cms-test-collection",
      title: "CMS test collection",
      description: "Temporary collection for API tests.",
      order: 10_000,
      createdAt: "2026-11-26",
      links: [
        {
          id: "cms-test-link",
          url: "https://example.com/first",
          title: "First test link",
          description: "Temporary link.",
          keyword: "test",
          order: 1,
        },
      ],
    };
    const publish = (data: unknown) => publishContent(
      request("http://localhost/api/admin/content", { section: "links", data })
    );

    expect((await publish([...base, collection])).status).toBe(200);
    const withSecondLink = [...base, {
      ...collection,
      links: [...collection.links, {
        id: "cms-test-link-2",
        url: "https://example.com/second",
        title: "Second test link",
        description: "Another temporary link.",
        keyword: "test",
        order: 2,
      }],
    }];
    expect((await publish(withSecondLink)).status).toBe(200);
    const editedLinks = withSecondLink.map((item) => item.id === collection.id
      ? { ...item, links: item.links.map((link) => link.id === "cms-test-link" ? { ...link, title: "Edited test link" } : link) }
      : item);
    expect((await publish(editedLinks)).status).toBe(200);
    const removedLink = editedLinks.map((item) => item.id === collection.id
      ? { ...item, links: item.links.filter((link) => link.id !== "cms-test-link-2") }
      : item);
    expect((await publish(removedLink)).status).toBe(200);
    expect((await publish(base)).status).toBe(200);

    const saved = storeMocks.writeContentFile.mock.calls.map((call) => JSON.parse(call[1]));
    expect(saved[0].some((item: { id: string }) => item.id === collection.id)).toBe(true);
    expect(saved[1].find((item: { id: string }) => item.id === collection.id).links).toHaveLength(2);
    expect(saved[2].find((item: { id: string }) => item.id === collection.id).links[0].title).toBe("Edited test link");
    expect(saved[3].find((item: { id: string }) => item.id === collection.id).links).toHaveLength(1);
    expect(saved[4].some((item: { id: string }) => item.id === collection.id)).toBe(false);
  });

  it("creates and updates a validated blog post in MDX storage", async () => {
    const post = {
      slug: "admin-route-test",
      title: "Admin route test",
      subtitle: "Publishing check",
      publishedAt: "2026-11-26",
      category: "Testing",
      excerpt: "A test post",
      tags: ["CMS"],
      content: "# Published\n\nThis is Markdown.",
    };

    const create = await publishBlog(
      request("http://localhost/api/admin/blog", { action: "save", post })
    );
    expect(create.status).toBe(200);
    expect(storeMocks.writeContentFile).toHaveBeenCalledWith(
      "content/blog/admin-route-test.mdx",
      expect.stringContaining("# Published"),
      "content(blog): publish admin-route-test"
    );

    storeMocks.contentFileExists.mockResolvedValue(true);
    const update = await publishBlog(
      request("http://localhost/api/admin/blog", {
        action: "save",
        post: { ...post, title: "Updated title" },
        originalSlug: post.slug,
      })
    );
    expect(update.status).toBe(200);
  });

  it("rejects duplicate blog slugs and removes a post on delete", async () => {
    const post = {
      slug: "existing-post",
      title: "Existing post",
      subtitle: "Subtitle",
      publishedAt: "2026-11-26",
      category: "Testing",
      excerpt: "An excerpt",
      tags: [],
      content: "Body",
    };
    storeMocks.contentFileExists.mockResolvedValue(true);
    const duplicate = await publishBlog(
      request("http://localhost/api/admin/blog", { action: "save", post })
    );
    expect(duplicate.status).toBe(409);

    const deletion = await publishBlog(
      request("http://localhost/api/admin/blog", { action: "delete", slug: post.slug })
    );
    expect(deletion.status).toBe(200);
    expect(storeMocks.deleteContentFile).toHaveBeenCalledWith(
      "content/blog/existing-post.mdx",
      "content(blog): delete existing-post"
    );
  });
});
