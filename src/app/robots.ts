import type { MetadataRoute } from "next";
import { isPortfolioMode, siteUrl } from "@/lib/app-mode";
export default function robots(): MetadataRoute.Robots {
  if (isPortfolioMode) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
