import type { Metadata } from "next";
import { Libre_Caslon_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import ConditionalFooter from "@/components/layout/ConditionalFooter";
import SmoothScroll from "@/components/animations/SmoothScroll";
import { isPortfolioMode, siteUrl } from "@/lib/app-mode";
const libre = Libre_Caslon_Display({ subsets:["latin"], weight:"400", variable:"--font-libre", display:"swap" });
const dm = DM_Sans({ subsets:["latin"], variable:"--font-dm", display:"swap" });
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title:{ default:"Forma Architecture — Spaces shaped by their surroundings", template:"%s — Forma Architecture" },
  description:"Forma brings architecture, interior design and construction together to create considered, functional and enduring spaces. Concept portfolio website by ZENVAYR.",
  robots: isPortfolioMode ? { index: false, follow: false } : { index: true, follow: true },
  alternates: { canonical: "/" },
  twitter: { card: "summary_large_image", title: "Forma Architecture", description: "Architecture, interiors and construction — concept portfolio by ZENVAYR." },
  openGraph:{ title:"Forma Architecture", description:"Architecture, interiors and construction, shaped by their surroundings.", images:["https://res.cloudinary.com/d0kojcth/image/upload/v1798362047/forma/casa-oliva.webp"], type:"website" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (<html lang="en" className={`${libre.variable} ${dm.variable}`}><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "WebSite", name: "Forma Architecture",
        url: siteUrl, description: "Concept architecture portfolio website by ZENVAYR.",
      }) }} /><a href="#main" className="skip-link">Skip to content</a><SmoothScroll/><Header/><main id="main">{children}</main><ConditionalFooter/></body></html>);
}
