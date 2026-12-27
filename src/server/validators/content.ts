import { z } from "zod";
export const projectSchema = z.object({
  title: z.string().min(2), slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  categoryId: z.string().uuid(), location: z.string().min(1), country: z.string().min(1),
  year: z.number().int().min(1900).max(2100), area: z.string().min(1),
  duration: z.string().default(""), architecturalStyle: z.string().default(""),
  description: z.string().min(10), designChallenge: z.string().default(""),
  designSolution: z.string().default(""), materials: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  publicationStatus: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  updatedAt: z.string().optional(),
});
export const serviceSchema = z.object({
  title: z.string().min(2), slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().min(5), longDescription: z.string().default(""),
  coverImage: z.string().url().or(z.literal("")).default(""),
  benefits: z.array(z.string()).default([]), included: z.array(z.string()).default([]),
  deliverables: z.array(z.string()).default([]),
  process: z.array(z.object({ title: z.string(), description: z.string() })).default([]),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
  isActive: z.boolean().default(true), sortOrder: z.number().int().default(0),
});
export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
