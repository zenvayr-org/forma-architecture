export const appMode = process.env.APP_MODE === "business" ? "business" : "portfolio";
export const isPortfolioMode = appMode === "portfolio";
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://forma-architecture-sage.vercel.app";
