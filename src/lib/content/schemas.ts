import { z } from "zod";

/** Only http(s) URLs are allowed in content — never javascript: or data: URIs. */
const httpUrl = z
  .url()
  .refine((value) => /^https?:\/\//i.test(value), "Must be an http(s) URL.");

const optionalHttpUrl = z.preprocess(
  (value) => (value === "" ? undefined : value),
  httpUrl.optional()
);
const orderNumber = z.number().int().min(0).max(100_000);
const safeText = (max = 500) => z.string().trim().min(1).max(max);

const idSchema = z
  .string()
  .trim()
  .max(100)
  .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only.");

const stringList = z
  .array(z.string().max(5_000))
  .max(100)
  .transform((items) => items.map((item) => item.trim()).filter(Boolean));

export const trajectoryItemSchema = z.object({
  id: idSchema,
  period: safeText(100),
  role: safeText(200),
  organization: safeText(200),
  location: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().max(200).optional()
  ),
  description: safeText(5000),
  deliverables: stringList,
  order: orderNumber,
});

export const projectSchema = z.object({
  slug: idSchema,
  title: safeText(200),
  subtitle: safeText(300),
  category: z.enum([
    "AI & SYSTEMS",
    "SECURITY & WEB3",
    "DATA & ARCHIVES",
    "UI ARCHITECTURE",
  ]),
  year: safeText(20),
  role: safeText(200),
  clientOrOrg: safeText(200),
  displayOrder: orderNumber,
  description: safeText(2000),
  longDescription: safeText(20_000),
  tags: stringList,
  metrics: safeText(300),
  githubUrl: httpUrl,
  liveUrl: optionalHttpUrl,
  image: optionalHttpUrl,
  featured: z.boolean().optional(),
  architectureNotes: stringList,
  keyOutcomes: stringList,
});

export const curatedLinkSchema = z.object({
  id: idSchema,
  url: httpUrl,
  title: safeText(200),
  description: safeText(2000),
  keyword: safeText(100),
  iconUrl: optionalHttpUrl,
  order: orderNumber,
});

export const linkCollectionSchema = z.object({
  id: idSchema,
  title: safeText(200),
  description: safeText(2000),
  order: orderNumber,
  createdAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "createdAt must be YYYY-MM-DD"),
  links: z.array(curatedLinkSchema).max(500),
});

export const blogPostInputSchema = z.object({
  slug: idSchema,
  title: safeText(200),
  subtitle: safeText(300),
  publishedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "publishedAt must be YYYY-MM-DD")
    .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "publishedAt must be a real date"),
  category: safeText(100),
  excerpt: safeText(2000),
  tags: stringList,
  content: z.string().trim().min(1, "content is required").max(200_000),
  coverImage: optionalHttpUrl,
});

export const CONTENT_SCHEMAS = {
  trajectory: z.array(trajectoryItemSchema).max(500),
  projects: z.array(projectSchema).max(500),
  links: z.array(linkCollectionSchema).max(100),
} as const;

export type ContentSection = keyof typeof CONTENT_SCHEMAS;
export type TrajectoryItemInput = z.infer<typeof trajectoryItemSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type LinkCollectionInput = z.infer<typeof linkCollectionSchema>;
export type BlogPostInput = z.infer<typeof blogPostInputSchema>;
