import type { Metadata } from "next"; import Image from "next/image"; import Link from "next/link";
import PageHero from "@/components/ui/PageHero"; import { getServices } from "@/services/content";
export const metadata:Metadata={title:"Services",description:"Architecture, interiors, construction, renovation, landscape and 3D visualization."};
export default async function Page(){ const services=await getServices(); return (<>
  <PageHero eyebrow="Our expertise" title="Architecture, interiors and construction." text="One studio guiding your project from first idea to final handover." image="https://res.cloudinary.com/d0kojcth/image/upload/v1798362047/forma/casa-oliva.webp" alt="Mediterranean villa at golden hour"/>
  <section className="shell space-y-20 py-16 md:py-24">{services.map((s,i)=>(
    <article key={s.slug} className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-16 ${i%2?"":""}`}>
      <div className={`img-zoom relative aspect-[16/10] overflow-hidden ${i%2?"lg:order-2":""}`}><Image src={s.image} alt={s.alt} fill sizes="(max-width:1024px) 100vw,50vw" className="object-cover"/></div>
      <div><p className="text-sm font-semibold text-primary">{s.id}</p><h2 className="display mt-2 text-5xl">{s.title}</h2><p className="mt-4 max-w-md text-lg text-muted">{s.description}</p>
      <Link href={`/quote?service=${s.slug}`} className="btn btn-primary mt-7">Request a quote</Link></div>
    </article>))}
  </section></>); }
