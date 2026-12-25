import { z } from "zod";
import {
  isLinkedInEmbedUrl,
  toLinkedInEmbedUrl,
} from "@/lib/build-in-public";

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

/** Local certificate scans live in /public, so plain site paths are allowed too. */
const imageSrc = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (value) => /^https?:\/\//i.test(value) || /^\/[\w\-./%]+$/.test(value),
    "Use an http(s) URL or a site path such as /certificates/file.jpg."
  );

const optionalText = (max: number) =>
  z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().max(max).optional()
  );

/** Read-more links may point off-site or at a page inside this site. */
const siteOrHttpUrl = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (value) => /^https?:\/\//i.test(value) || /^\/[\w\-./%#?=&]*$/.test(value),
    "Use an http(s) URL or a site path such as /projects/skillbridge."
  );

const optionalSiteOrHttpUrl = z.preprocess(
  (value) => (value === "" ? undefined : value),
  siteOrHttpUrl.optional()
);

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
  notes: optionalText(20_000),
  tags: z
    .array(z.string().trim().min(1).max(60))
    .max(20)
    .optional(),
  source: optionalText(80),
  savedAt: optionalText(64),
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

export const certificationSchema = z.object({
  id: idSchema,
  title: safeText(200),
  issuer: safeText(200),
  program: safeText(300),
  issuedOn: safeText(40),
  grade: optionalText(40),
  credentialId: optionalText(100),
  description: safeText(2000),
  image: imageSrc,
  verifyUrl: optionalHttpUrl,
  order: orderNumber,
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
  order: z.number().int().min(0).max(100_000).optional(),
});

const calendarDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD")
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }, "date must be a real calendar date");

export const buildEventSchema = z.object({
  id: idSchema,
  // Paste-only entries start without text; the embedded post carries the content.
  title: z.string().trim().max(200),
  description: z.string().trim().max(2000),
  category: z.string().trim().max(100),
  tags: stringList,
  date: calendarDate,
  embedUrl: z.preprocess(
    (value) => {
      if (value === "" || value === undefined || value === null) return undefined;
      if (typeof value !== "string") return value;
      const trimmed = value.trim();
      if (!trimmed) return undefined;
      return toLinkedInEmbedUrl(trimmed) ?? trimmed;
    },
    z
      .string()
      .trim()
      .max(500)
      .refine(
        isLinkedInEmbedUrl,
        "Use a LinkedIn embed URL, e.g. https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:123."
      )
      .optional()
  ),
  linkUrl: optionalSiteOrHttpUrl,
  linkLabel: optionalText(80),
  order: orderNumber,
});

export const CONTENT_SCHEMAS = {
  trajectory: z.array(trajectoryItemSchema).max(500),
  projects: z.array(projectSchema).max(500),
  links: z.array(linkCollectionSchema).max(100),
  certifications: z.array(certificationSchema).max(500),
  buildInPublic: z.array(buildEventSchema).max(500),
} as const;

export type ContentSection = keyof typeof CONTENT_SCHEMAS;
export type TrajectoryItemInput = z.infer<typeof trajectoryItemSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type LinkCollectionInput = z.infer<typeof linkCollectionSchema>;
export type CertificationInput = z.infer<typeof certificationSchema>;
export type BuildEventInput = z.infer<typeof buildEventSchema>;
export type BlogPostInput = z.infer<typeof blogPostInputSchema>;
