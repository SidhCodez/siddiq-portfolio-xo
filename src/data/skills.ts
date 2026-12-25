import {
  Accessibility,
  FileText,
  ListFilter,
  Map,
  MousePointerClick,
  Route,
  Search,
  SquareKanban,
  SwatchBook,
  Target,
  Type,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import type { IconType } from "react-icons";
import {
  SiCloudflare,
  SiCss,
  SiFigma,
  SiGit,
  SiGraphql,
  SiHtml5,
  SiJavascript,
  SiNodedotjs,
  SiPostgresql,
  SiPrisma,
  SiReact,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
} from "react-icons/si";

export type SkillCategoryId = "frontend" | "design" | "product" | "backend";

export type SkillIcon = IconType | LucideIcon;

export interface Skill {
  name: string;
  category: SkillCategoryId;
  /** One official logo/line icon, or a pair for combined named technologies. */
  icon: SkillIcon | SkillIcon[];
}

export interface SkillCategory {
  id: SkillCategoryId;
  index: string;
  eyebrow: string;
  title: string;
  description: string;
}

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  {
    id: "frontend",
    index: "01",
    eyebrow: "Frontend",
    title: "Frontend & Interface",
    description:
      "I build fast, accessible interfaces with semantic markup, typed React and predictable state.",
  },
  {
    id: "design",
    index: "02",
    eyebrow: "Design",
    title: "Design & Accessibility",
    description:
      "I turn design tokens, typography and motion into accessible, production-ready UI systems.",
  },
  {
    id: "product",
    index: "03",
    eyebrow: "Product",
    title: "Product & Delivery",
    description:
      "I frame problems, scope MVPs and document requirements so teams build the right thing.",
  },
  {
    id: "backend",
    index: "04",
    eyebrow: "Backend & Tooling",
    title: "Backend & Tooling",
    description:
      "I ship typed APIs, edge deployments and relational data behind automated checks.",
  },
];

export const SKILLS: readonly Skill[] = [
  // Frontend & Interface
  { name: "HTML", category: "frontend", icon: SiHtml5 },
  { name: "CSS", category: "frontend", icon: SiCss },
  { name: "JavaScript", category: "frontend", icon: SiJavascript },
  { name: "TypeScript / Strict Types", category: "frontend", icon: SiTypescript },
  { name: "React 19 / Modern Hooks", category: "frontend", icon: SiReact },
  // Simple Icons has no Zustand mark — line icon for the state-architecture concept.
  { name: "State Architecture (Zustand)", category: "frontend", icon: Waypoints },
  { name: "Tailwind CSS v3 & v4", category: "frontend", icon: SiTailwindcss },

  // Design & Accessibility
  { name: "Design Tokens & Palettes", category: "design", icon: SwatchBook },
  { name: "Editorial Serif Typestacks", category: "design", icon: Type },
  // Simple Icons has no Motion mark — line icon for the micro-interaction concept.
  { name: "Micro-interactions (Motion)", category: "design", icon: MousePointerClick },
  { name: "WCAG 2.1 AA Accessibility", category: "design", icon: Accessibility },
  { name: "Figma Component Systems", category: "design", icon: SiFigma },

  // Product & Delivery
  { name: "Product Thinking & Problem Framing", category: "product", icon: Target },
  { name: "PRDs & Requirement Gathering", category: "product", icon: FileText },
  { name: "MVP Scoping & Feature Prioritization", category: "product", icon: ListFilter },
  { name: "User Research & UX Principles", category: "product", icon: Search },
  { name: "User Flows & Journey Mapping", category: "product", icon: Route },
  { name: "Product Roadmapping", category: "product", icon: Map },
  { name: "Feature Planning & Documentation", category: "product", icon: SquareKanban },

  // Backend & Tooling
  { name: "REST & GraphQL APIs", category: "backend", icon: SiGraphql },
  { name: "Node.js / Edge APIs", category: "backend", icon: SiNodedotjs },
  {
    name: "Vercel & Cloudflare Edge",
    category: "backend",
    icon: [SiVercel, SiCloudflare],
  },
  {
    name: "PostgreSQL & Prisma",
    category: "backend",
    icon: [SiPostgresql, SiPrisma],
  },
  { name: "Git Workflow & CI/CD", category: "backend", icon: SiGit },
];
