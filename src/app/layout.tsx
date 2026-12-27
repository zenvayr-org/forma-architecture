import type { Metadata } from "next";
import { Libre_Caslon_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import ConditionalFooter from "@/components/layout/ConditionalFooter";
import SmoothScroll from "@/components/animations/SmoothScroll";
const libre = Libre_Caslon_Display({ subsets:["latin"], weight:"400", variable:"--font-libre", display:"swap" });
const dm = DM_Sans({ subsets:["latin"], variable:"--font-dm", display:"swap" });
export const metadata: Metadata = {
  metadataBase: new URL("https://forma-architecture-sage.vercel.app"),
  title:{ default:"Forma Architecture — Spaces shaped by their surroundings", template:"%s — Forma Architecture" },
  description:"Forma brings architecture, interior design and construction together to create considered, functional and enduring spaces. Concept portfolio website by ZENVAYR.",
  openGraph:{ title:"Forma Architecture", description:"Architecture, interiors and construction, shaped by their surroundings.", images:["https://res.cloudinary.com/d0kojcth/image/upload/v1798362047/forma/casa-oliva.webp"], type:"website" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (<html lang="en" className={`${libre.variable} ${dm.variable}`}><body><SmoothScroll/><Header/><main>{children}</main><ConditionalFooter/></body></html>);
}
