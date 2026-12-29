import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_SCHEMAS, type ContentSection } from "@/lib/content/schemas";

const FILES: Record<ContentSection, string> = {
  trajectory: "content/trajectory.json",
  projects: "content/projects.json",
  links: "content/links.json",
  certifications: "content/certifications.json",
  communityNotes: "content/community-notes.json",
};

const sections = Object.keys(FILES) as ContentSection[];

describe("published content files", () => {
  it.each(sections)("%s matches its schema", (section) => {
    const raw = fs.readFileSync(path.join(process.cwd(), FILES[section]), "utf8");
    const parsed = CONTENT_SCHEMAS[section].safeParse(JSON.parse(raw));

    expect(parsed.error?.issues ?? []).toEqual([]);
    expect(parsed.success).toBe(true);
  });

  it("normalizes LinkedIn embed iframes on the server schema", () => {
    const parsed = CONTENT_SCHEMAS.communityNotes.safeParse([
      {
        id: "share-test",
        title: "Share test",
        description: "Short caption",
        category: "Meet-up",
        tags: [],
        date: "2026-09-19",
        embedUrl:
          '<iframe src="https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1" height="540" width="504" frameborder="0" allowfullscreen="" title="Embedded post"></iframe>',
        order: 1,
      },
    ]);

    expect(parsed.error?.issues ?? []).toEqual([]);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data[0].embedUrl).toBe(
        "https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1"
      );
    }
  });

  it("accepts paste-only entries with an embed and no text fields", () => {
    const parsed = CONTENT_SCHEMAS.communityNotes.safeParse([
      {
        id: "linkedin-7539975899526656000",
        title: "",
        description: "",
        category: "",
        tags: [],
        date: "2026-12-25",
        embedUrl:
          "https://www.linkedin.com/embed/feed/update/urn:li:share:7539975899526656000?collapsed=1",
        order: 1,
      },
    ]);

    expect(parsed.error?.issues ?? []).toEqual([]);
    expect(parsed.success).toBe(true);
  });

  it("uses unique project slugs and collection ids", () => {
    const projects = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), FILES.projects), "utf8")
    ) as { slug: string }[];
    const links = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), FILES.links), "utf8")
    ) as { id: string }[];

    expect(new Set(projects.map((project) => project.slug)).size).toBe(
      projects.length
    );
    expect(new Set(links.map((collection) => collection.id)).size).toBe(
      links.length
    );
  });
});
