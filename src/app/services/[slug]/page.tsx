export const revalidate = 60;
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import FaqAccordion from "@/components/services/FaqAccordion";
import Reveal from "@/components/animations/Reveal";
import { getProjectBySlug, getServiceBySlug, getServices } from "@/services/content";
export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service not found" };
  return { title: service.title, description: service.description,
    openGraph: { title: `${service.title} · Forma Architecture`, description: service.description, images: [service.image] } };
}
export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();
  const related = (await Promise.all(service.relatedProjects.map(getProjectBySlug)))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  return (<>
    <section className="relative flex min-h-[88svh] items-end overflow-hidden bg-charcoal text-white">
      <Image src={service.image} alt={service.alt} fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/35" aria-hidden />
      <div className="shell relative pb-16 pt-44 md:pb-24">
        <Link href="/services" className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-white/85 hover:text-primary">
          <ArrowLeft size={16} /> All services
        </Link>
        <p className="eyebrow !text-white/70">{service.id} — Service</p>
        <h1 className="display mt-4 max-w-4xl text-[clamp(3rem,9vw,7rem)]">{service.title}</h1>
        <p className="mt-6 max-w-2xl text-lg text-white/85">{service.description}</p>
        <Link href={`/quote?service=${service.slug}`} className="btn btn-primary mt-9 !px-8 !py-4">
          Request a quotation <ArrowRight size={18} />
        </Link>
      </div>
    </section>
    <section className="shell grid gap-14 py-20 md:py-28 lg:grid-cols-12 lg:gap-20">
      <Reveal className="lg:col-span-7">
        <p className="eyebrow">About this service</p>
        <p className="display mt-6 text-[clamp(1.8rem,4vw,2.8rem)] leading-snug">{service.longDescription}</p>
        <h2 className="display mt-16 text-4xl">Working process</h2>
        <ol className="mt-8">
          {service.process.map((step, i) => (
            <li key={step.title} className="flex gap-6 border-t border-line py-6 last:border-b">
              <span className="display text-3xl text-primary-hover">{String(i + 1).padStart(2, "0")}</span>
              <div><h3 className="display text-2xl">{step.title}</h3><p className="mt-1.5 max-w-xl text-muted">{step.text}</p></div>
            </li>
          ))}
        </ol>
      </Reveal>
      <Reveal delay={.1} className="lg:col-span-5">
        <div className="bg-surface/70 p-8">
          <h2 className="display text-3xl">What is included</h2>
          <ul className="mt-6 space-y-3">
            {service.included.map((item) => (
              <li key={item} className="flex items-start gap-3"><Check size={18} className="mt-0.5 shrink-0 text-primary-hover" />{item}</li>
            ))}
          </ul>
          <h3 className="display mt-10 text-2xl">You receive</h3>
          <ul className="mt-4 space-y-2 text-muted">
            {service.deliverables.map((d) => <li key={d}>— {d}</li>)}
          </ul>
        </div>
        <div className="mt-8 border border-line p-8">
          <h2 className="display text-3xl">Why Forma</h2>
          <ul className="mt-6 space-y-3">
            {service.benefits.map((b) => (
              <li key={b} className="flex items-start gap-3"><Check size={18} className="mt-0.5 shrink-0 text-primary-hover" />{b}</li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
    {related.length > 0 && (
      <section className="shell pb-20 md:pb-28">
        <Reveal><p className="eyebrow">In practice</p>
        <h2 className="display mb-10 mt-5 text-[clamp(2.4rem,6vw,4.5rem)]">Related concept projects</h2></Reveal>
        <div className="grid gap-8 md:grid-cols-3">
          {related.map((p) => (
            <Link key={p.slug} href={`/projects/${p.slug}`} className="group block">
              <div className="img-zoom relative aspect-[4/3] overflow-hidden">
                <Image src={p.coverImage} alt={p.alt} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />
              </div>
              <h3 className="display mt-4 text-3xl">{p.title}</h3>
              <p className="mt-1 text-[15px] text-muted">{p.location}, {p.country} · {p.category} · {p.year}</p>
            </Link>
          ))}
        </div>
      </section>
    )}
    <section className="shell pb-20 md:pb-28">
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <p className="eyebrow">Questions</p>
          <h2 className="display mt-5 text-[clamp(2.2rem,5vw,3.8rem)]">Before you ask</h2>
        </Reveal>
        <div className="lg:col-span-8"><FaqAccordion faqs={service.faqs} /></div>
      </div>
    </section>
    <section className="bg-charcoal py-20 text-white md:py-28">
      <div className="shell flex flex-wrap items-end justify-between gap-8">
        <h2 className="display max-w-2xl text-[clamp(2.4rem,6vw,4.5rem)]">Ready to talk {service.title.toLowerCase()}?</h2>
        <Link href={`/quote?service=${service.slug}`} className="btn btn-primary !px-8 !py-4">Request a quotation</Link>
      </div>
    </section>
  </>);
}
