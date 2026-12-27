import { config } from "dotenv";
config({ path: ".env.local" });
config();
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { projects } from "../src/data/projects";
import { services } from "../src/data/services";
import { pricingConfig } from "../src/lib/pricing";

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL! }),
});

const CATEGORY_SLUGS: Record<string, string> = {
  Residential: "residential", Hospitality: "hospitality",
  Commercial: "commercial", "Interior Design": "interior-design",
};
const TYPE_MAP: Record<string, string> = {
  residential: "RESIDENTIAL", commercial: "COMMERCIAL", hospitality: "HOSPITALITY",
  interior: "INTERIOR", renovation: "RENOVATION", landscape: "LANDSCAPE",
};

async function main() {
  // Categories
  const categories = new Map<string, string>();
  for (const [i, name] of Object.keys(CATEGORY_SLUGS).entries()) {
    const cat = await prisma.category.upsert({
      where: { slug: CATEGORY_SLUGS[name] },
      update: { name, sortOrder: i },
      create: { name, slug: CATEGORY_SLUGS[name], sortOrder: i },
    });
    categories.set(name, cat.id);
  }
  // Services
  const serviceIds = new Map<string, string>();
  for (const [i, s] of services.entries()) {
    const data = {
      title: s.title, description: s.description, shortDescription: s.description,
      longDescription: s.longDescription, coverImage: s.image, benefits: s.benefits,
      included: s.included, deliverables: s.deliverables,
      process: s.process, faqs: s.faqs, isActive: true, sortOrder: i,
    };
    const row = await prisma.service.upsert({
      where: { slug: s.slug }, update: data, create: { slug: s.slug, ...data },
    });
    serviceIds.set(s.slug, row.id);
  }
  // Projects + images (existing Cloudinary demo images)
  for (const p of projects) {
    const data = {
      title: p.title, categoryId: categories.get(p.category)!,
      location: p.location, country: p.country, year: p.year, area: p.area,
      duration: p.duration, architecturalStyle: p.architecturalStyle,
      description: p.description, designChallenge: p.designChallenge,
      designSolution: p.designSolution, materials: p.materials,
      featured: !!p.featured,
      publicationStatus: "PUBLISHED" as const, publishedAt: new Date(),
    };
    const row = await prisma.project.upsert({
      where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data },
    });
    await prisma.projectImage.deleteMany({ where: { projectId: row.id } });
    const images = [
      { src: p.coverImage, alt: p.alt, caption: "Principal view", type: "COVER" as const },
      ...p.galleryImages.map((g) => ({ src: g.src, alt: g.alt, caption: g.caption, type: "GALLERY" as const })),
      ...(p.beforeImage && p.afterImage ? [
        { src: p.beforeImage, alt: `${p.title} before`, caption: "Before", type: "BEFORE" as const },
        { src: p.afterImage, alt: `${p.title} after`, caption: "After", type: "AFTER" as const },
      ] : []),
    ];
    for (const [i, img] of images.entries()) {
      const asset = await prisma.mediaAsset.create({
        data: { storageProvider: "cloudinary", secureUrl: img.src, accessLevel: "public" },
      });
      await prisma.projectImage.create({
        data: { projectId: row.id, assetId: asset.id, altText: img.alt, caption: img.caption, imageType: img.type, sortOrder: i },
      });
    }
    for (const slug of p.services) {
      const serviceId = serviceIds.get(slug);
      if (serviceId) {
        await prisma.projectService.upsert({
          where: { projectId_serviceId: { projectId: row.id, serviceId } },
          update: {}, create: { projectId: row.id, serviceId },
        });
      }
    }
  }
  // Pricing rules (fictional demonstration rates)
  for (const [key, rate] of Object.entries(pricingConfig.ratesPerSqFt)) {
    const type = TYPE_MAP[key] as never;
    const existing = await prisma.pricingRule.findFirst({ where: { projectType: type, isActive: true } });
    const data = {
      baseRate: rate, standardMultiplier: pricingConfig.finishMultipliers.standard,
      premiumMultiplier: pricingConfig.finishMultipliers.premium,
      luxuryMultiplier: pricingConfig.finishMultipliers.luxury,
      estimateRangePercentage: 10, currency: "USD", isActive: true,
    };
    if (existing) await prisma.pricingRule.update({ where: { id: existing.id }, data });
    else await prisma.pricingRule.create({ data: { projectType: type, version: 1, ...data } });
  }
  for (const s of pricingConfig.additionalServices) {
    await prisma.additionalServicePricing.upsert({
      where: { key: s.id },
      update: { label: s.label, pricingType: s.kind === "flat" ? "FLAT" : "PERCENT_OF_BASE", price: s.value, isActive: true },
      create: {
        key: s.id, label: s.label, pricingType: s.kind === "flat" ? "FLAT" : "PERCENT_OF_BASE",
        price: s.value,
        includedForTypes: Object.entries(pricingConfig.includedServices).filter(([, ids]) => ids.includes(s.id)).map(([t]) => TYPE_MAP[t]) as never,
      },
    });
  }
  await prisma.siteSettings.upsert({
    where: { id: "default" }, update: {},
    create: {
      id: "default", companyName: "Forma Architecture",
      companyEmail: "studio@forma-architecture.example", companyPhone: "+34 971 000 000",
      companyAddress: "Carrer de la Llum 12, 07001 Palma, Mallorca (demo)",
      businessHours: "Monday–Friday, 9:00–18:00 CET", defaultCurrency: "USD",
    },
  });
  console.log("Seed complete: categories, services, 6 projects, pricing, settings.");
}
main().finally(() => prisma.$disconnect());
