import type { Metadata } from "next"; import Image from "next/image"; import Link from "next/link";
import PageHero from "@/components/ui/PageHero"; import { getProjects } from "@/services/content";
export const metadata:Metadata={title:"Projects",description:"Selected Forma Architecture concept projects."};
export default async function Page(){ const projects=await getProjects(); return (<>
  <PageHero eyebrow="Portfolio" title="Our Projects" text="Homes, retreats, galleries and restaurants — each one shaped by its place." image="https://res.cloudinary.com/d0kojcth/image/upload/v1798362048/forma/azure-retreat.webp" alt="Luxury coastal retreat architecture"/>
  <section className="shell grid gap-x-8 gap-y-14 py-16 md:grid-cols-2 md:py-24">{projects.map(p=>(
    <article key={p.slug} id={p.slug}><div className="img-zoom relative aspect-[16/10] overflow-hidden"><Image src={p.image} alt={p.alt} fill sizes="(max-width:768px) 100vw,50vw" className="object-cover"/></div>
    <h2 className="display mt-5 text-4xl">{p.title}</h2><p className="mt-1 text-muted">{p.location}, {p.country} · {p.category} · {p.year}</p>
    <Link href={`/quote?project=${p.slug}`} className="mt-3 inline-block font-medium underline decoration-primary decoration-2 underline-offset-4">Request a similar project</Link></article>))}
  </section></>); }
