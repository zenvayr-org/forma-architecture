export type GalleryImage = { src: string; alt: string; caption: string };
export type Project = {
  id: string; slug: string; title: string;
  category: "Residential" | "Hospitality" | "Commercial" | "Interior Design";
  location: string; country: string; year: number;
  area: string; duration: string; architecturalStyle: string;
  materials: string[]; description: string;
  designChallenge: string; designSolution: string;
  coverImage: string; image: string; alt: string;
  galleryImages: GalleryImage[];
  floorPlan?: string; beforeImage?: string; afterImage?: string;
  featured?: boolean; services: string[];
  relatedProjects: string[]; publicationStatus: "published" | "draft";
};
export type Service = {
  id: string; slug: string; title: string; description: string; image: string; alt: string;
  longDescription: string; benefits: string[]; included: string[];
  process: { title: string; text: string }[]; deliverables: string[];
  faqs: { question: string; answer: string }[]; relatedProjects: string[];
};
