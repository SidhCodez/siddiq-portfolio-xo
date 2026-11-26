import fs from "node:fs/promises";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { deleteContentFile, writeContentFile } from "@/lib/content/store";

const originalEnv = {
  token: process.env.GITHUB_TOKEN,
  repo: process.env.GITHUB_REPO,
  branch: process.env.GITHUB_BRANCH,
};

afterEach(async () => {
  vi.unstubAllEnvs();
  if (originalEnv.token === undefined) delete process.env.GITHUB_TOKEN;
  else process.env.GITHUB_TOKEN = originalEnv.token;
  if (originalEnv.repo === undefined) delete process.env.GITHUB_REPO;
  else process.env.GITHUB_REPO = originalEnv.repo;
  if (originalEnv.branch === undefined) delete process.env.GITHUB_BRANCH;
  else process.env.GITHUB_BRANCH = originalEnv.branch;
  vi.unstubAllGlobals();
  await fs.rm(path.join(process.cwd(), "content/cms-store-test.json"), { force: true });
});

describe("content publishing store", () => {
  it("writes and deletes content files in local development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    delete process.env.GITHUB_TOKEN;
    delete process.env.GITHUB_REPO;
    const relativePath = "content/cms-store-test.json";
    const absolutePath = path.join(process.cwd(), relativePath);

    await writeContentFile(relativePath, "{\"published\":true}\n", "test publish");
    expect(await fs.readFile(absolutePath, "utf8")).toBe("{\"published\":true}\n");
    await deleteContentFile(relativePath, "test delete");
    await expect(fs.access(absolutePath)).rejects.toThrow();
  });

  it("commits content through GitHub and uses the current SHA for deletion", async () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.GITHUB_TOKEN = "test-token";
    process.env.GITHUB_REPO = "owner/repo";
    process.env.GITHUB_BRANCH = "main";
    const mockFetch = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(new Response("{}", { status: 201 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ sha: "current-sha" }), { status: 200 }))
      .mockResolvedValueOnce(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", mockFetch);

    await writeContentFile("content/cms-test.json", "published", "test publish");
    await deleteContentFile("content/cms-test.json", "test delete");

    expect(mockFetch.mock.calls.map(([, init]) => init?.method ?? "GET")).toEqual([
      "GET",
      "PUT",
      "GET",
      "DELETE",
    ]);
    const createPayload = JSON.parse(String(mockFetch.mock.calls[1]?.[1]?.body));
    expect(Buffer.from(createPayload.content, "base64").toString("utf8")).toBe("published");
    expect(JSON.parse(String(mockFetch.mock.calls[3]?.[1]?.body)).sha).toBe("current-sha");
  });

  it("rejects paths outside the content directory", async () => {
    await expect(writeContentFile("../outside.txt", "no", "test")).rejects.toThrow(
      "Invalid content path."
    );
  });
});
