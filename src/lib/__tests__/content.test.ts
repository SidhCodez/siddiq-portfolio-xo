import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_SCHEMAS, type ContentSection } from "@/lib/content/schemas";

const FILES: Record<ContentSection, string> = {
  trajectory: "content/trajectory.json",
  projects: "content/projects.json",
  links: "content/links.json",
  certifications: "content/certifications.json",
  buildInPublic: "content/build-in-public.json",
};

const sections = Object.keys(FILES) as ContentSection[];

describe("published content files", () => {
  it.each(sections)("%s matches its schema", (section) => {
    const raw = fs.readFileSync(path.join(process.cwd(), FILES[section]), "utf8");
    const parsed = CONTENT_SCHEMAS[section].safeParse(JSON.parse(raw));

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
