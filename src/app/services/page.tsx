export const revalidate = 60;
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import { getServices } from "@/services/content";
export const metadata: Metadata = {
  title: "Services",
  description: "Architecture, interior design, construction, renovation, landscape design and 3D visualization by Forma Architecture.",
};
export default async function ServicesPage() {
  const services = await getServices();
  return (<>
    <section className="relative flex min-h-[86svh] items-end overflow-hidden bg-charcoal text-white">
      <Image src="https://res.cloudinary.com/d0kojcth/image/upload/v1798362052/forma/studio.webp"
        alt="Forma Architecture studio with scale models and material samples" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/35" aria-hidden />
      <div className="shell relative pb-16 pt-44 md:pb-24">
        <Reveal>
          <p className="eyebrow !text-white/70">Our expertise</p>
          <h1 className="display mt-5 max-w-4xl text-[clamp(3rem,8vw,6.5rem)]">Architecture, interiors and construction.</h1>
          <p className="mt-6 max-w-2xl text-lg text-white/80">
            One studio from first idea to final handover — design, materials and building
            coordinated by the same team, so nothing is lost between drawing and site.
          </p>
        </Reveal>
      </div>
    </section>
    <section className="shell py-8 md:py-12">
      {services.map((s, i) => (
        <article key={s.slug} className="grid items-center gap-10 border-b border-line py-16 last:border-0 md:py-24 lg:grid-cols-2 lg:gap-20">
          <Reveal className={i % 2 ? "lg:order-2" : ""}>
            <Link href={`/services/${s.slug}`} className="img-zoom group relative block aspect-[16/11] overflow-hidden" aria-label={`Explore ${s.title}`}>
              <Image src={s.image} alt={s.alt} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
              <span className="absolute left-5 top-5 bg-charcoal/70 px-3 py-1 text-xs font-semibold uppercase tracking-[.18em] text-white backdrop-blur">{s.id}</span>
            </Link>
          </Reveal>
          <Reveal delay={.08} className={i % 2 ? "lg:order-1" : ""}>
            <p className="eyebrow">{s.id} — Service</p>
            <h2 className="display mt-4 text-[clamp(2.4rem,5vw,4rem)]">{s.title}</h2>
            <p className="mt-5 max-w-xl text-lg text-muted">{s.longDescription}</p>
            <ul className="mt-7 space-y-2.5">
              {s.included.slice(0, 4).map((item) => (
                <li key={item} className="flex items-start gap-3"><Check size={18} className="mt-0.5 shrink-0 text-primary-hover" />{item}</li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href={`/services/${s.slug}`} className="btn btn-dark">Explore service <ArrowUpRight size={16} /></Link>
              <Link href={`/quote?service=${s.slug}`} className="btn btn-primary">Request a quote <ArrowRight size={16} /></Link>
            </div>
          </Reveal>
        </article>
      ))}
    </section>
    <section className="bg-charcoal py-20 text-white md:py-28">
      <div className="shell flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="eyebrow !text-white/50">Not sure where to start?</p>
          <h2 className="display mt-5 max-w-2xl text-[clamp(2.4rem,6vw,4.5rem)]">Tell us about your project.</h2>
          <p className="mt-4 max-w-xl text-white/65">A two-minute quotation gives you a preliminary estimate and a clear next step.</p>
        </div>
        <Link href="/quote" className="btn btn-primary !px-8 !py-4">Get a quote</Link>
      </div>
    </section>
  </>);
}
