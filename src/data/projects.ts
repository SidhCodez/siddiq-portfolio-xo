import projectsData from "../../content/projects.json";

export interface Project {
  slug: string;
  title: string;
  subtitle: string;
  category: "AI & SYSTEMS" | "SECURITY & WEB3" | "DATA & ARCHIVES" | "UI ARCHITECTURE";
  year: string;
  role: string;
  clientOrOrg: string;
  /** Controls display order across the homepage and case-study pagination. */
  displayOrder: number;
  description: string;
  longDescription: string;
  tags: string[];
  metrics: string;
  githubUrl: string;
  /** Omitted when a project is deliberately headless or app-only. */
  liveUrl?: string;
  image?: string;
  featured?: boolean;
  architectureNotes: string[];
  keyOutcomes: string[];
}

/**
 * Content lives in content/projects.json so the hidden admin panel can publish
 * through Git. Importing the JSON keeps the public pages fully static.
 */
export const ALL_PROJECTS: Project[] = projectsData as Project[];

/** Case studies ordered by their explicit displayOrder. */
export const PROJECTS_BY_ORDER = [...ALL_PROJECTS].sort(
  (a, b) => a.displayOrder - b.displayOrder
);

/** Projects promoted to the homepage (featured first, capped at four). */
export const FEATURED_PROJECTS = PROJECTS_BY_ORDER.filter(
  (project) => project.featured
).slice(0, 4);
