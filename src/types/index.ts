export type Project = {
  id: string; slug: string; title: string; category: string; location: string;
  country: string; year: number; image: string; alt: string; featured?: boolean;
};
export type Service = {
  id: string; slug: string; title: string; description: string; image: string; alt: string;
};
