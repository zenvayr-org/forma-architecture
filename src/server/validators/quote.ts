import { z } from "zod";
export const estimateSchema = z.object({
  projectType: z.enum(["residential", "commercial", "hospitality", "interior", "renovation", "landscape"]),
  area: z.number().positive().max(1000000), unit: z.enum(["sqft", "sqm"]),
  finish: z.enum(["standard", "premium", "luxury"]),
  additionalServices: z.array(z.string()).max(10).default([]),
});
export const quoteSchema = estimateSchema.extend({
  name: z.string().min(2).max(120), email: z.string().email(), phone: z.string().max(40).optional(),
  country: z.string().min(2).max(80), city: z.string().min(1).max(80),
  floors: z.number().int().min(1).max(50).optional(),
  bedrooms: z.number().int().min(0).max(50).optional(),
  bathrooms: z.number().int().min(0).max(50).optional(),
  style: z.string().max(80).default(""), budget: z.number().nonnegative().optional(),
  budgetFlexible: z.boolean().default(false), timeline: z.string().max(80).optional(),
  requirements: z.string().max(4000).default(""),
  referenceProjectSlug: z.string().max(120).optional(),
  consent: z.literal(true),
  idempotencyKey: z.string().min(8).max(120),
});
