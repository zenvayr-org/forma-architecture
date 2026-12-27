export const revalidate = 60;
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Hero from "@/components/home/Hero";
import ServicesInteractive from "@/components/home/ServicesInteractive";
import BeforeAfter from "@/components/home/BeforeAfter";
import Process from "@/components/home/Process";
import Reveal from "@/components/animations/Reveal";
import { getFeaturedProjects, getServices } from "@/services/content";

export default async function HomePage(){
  const [projects,services]=await Promise.all([getFeaturedProjects(),getServices()]);
  return (<>
    <Hero/>

    <section className="shell py-20 md:py-36" aria-labelledby="about-heading">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-6">
          <p className="eyebrow">About Forma</p>
          <h2 id="about-heading" className="display mt-6 text-[clamp(2.4rem,5vw,4.3rem)]">We design spaces that belong to the people who live in them.</h2>
          <p className="mt-7 max-w-xl text-lg text-muted">Forma brings architecture, interior design and construction together in one studio — so a home is considered as a whole, from the first sketch on site to the last handle fitted on a door. The result is space that feels inevitable: functional, enduring, and quietly beautiful.</p>
          <Link href="/studio" className="group mt-8 inline-flex items-center gap-2 font-semibold underline decoration-primary decoration-2 underline-offset-8 hover:text-primary-hover">Explore our studio <ArrowRight size={18} className="transition-transform group-hover:translate-x-1"/></Link>
        </Reveal>
        <Reveal delay={.12} className="lg:col-span-6">
          <div className="img-zoom relative aspect-[4/3] overflow-hidden lg:ml-10">
            <Image src="https://res.cloudinary.com/d0kojcth/image/upload/v1798362052/forma/studio.webp" alt="Forma architecture studio with scale models, drawings and natural light" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover"/>
          </div>
          <p className="mt-4 text-sm text-muted lg:ml-10">Inside the studio — models, materials and morning light.</p>
        </Reveal>
      </div>
    </section>

    <section className="bg-surface/60 py-20 md:py-32" aria-labelledby="works-heading">
      <div className="shell">
        <Reveal><div className="flex flex-wrap items-end justify-between gap-6">
          <div><p className="eyebrow">Portfolio</p><h2 id="works-heading" className="display mt-5 text-[clamp(2.6rem,6vw,5rem)]">Selected Works</h2>
          <p className="mt-4 text-lg text-muted">A collection of spaces shaped by their surroundings.</p></div>
          <Link href="/projects" className="btn btn-dark">View all projects <ArrowUpRight size={17}/></Link>
        </div></Reveal>
        <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-12">
          {projects.map((p,i)=>(
            <Reveal key={p.slug} delay={(i%2)*.1} className={i%4===0?"md:col-span-7":i%4===1?"md:col-span-5 md:mt-24":i%4===2?"md:col-span-5":"md:col-span-7 md:mt-24"}>
              <Link href={`/projects/${p.slug}`} className="group block" aria-label={`${p.title}, ${p.location}, ${p.category}`}>
                <div className={`img-zoom relative overflow-hidden ${i%4===0||i%4===3?"aspect-[16/10]":"aspect-[4/3]"}`}>
                  <Image src={p.image} alt={p.alt} fill sizes="(max-width:768px) 100vw, 60vw" className="object-cover"/>
                  <span className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-charcoal opacity-0 transition-all duration-300 group-hover:opacity-100"><ArrowUpRight size={19}/></span>
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-ink/15 pt-4">
                  <h3 className="display text-3xl md:text-4xl">{p.title}</h3><span className="text-sm tabular-nums text-muted">{p.year}</span>
                </div>
                <p className="mt-1 text-[15px] text-muted">{p.location}, {p.country} &nbsp;·&nbsp; {p.category}</p>
              </Link>
            </Reveal>))}
        </div>
      </div>
    </section>

    <section className="shell py-20 md:py-32" aria-labelledby="services-heading">
      <Reveal><div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div><p className="eyebrow">Our expertise</p><h2 id="services-heading" className="display mt-5 text-[clamp(2.6rem,6vw,5rem)]">What we do</h2></div>
        <Link href="/services" className="btn btn-dark">Explore all services <ArrowUpRight size={17}/></Link>
      </div></Reveal>
      <ServicesInteractive services={services}/>
    </section>

    <section className="bg-charcoal py-20 text-white md:py-32" aria-labelledby="transform-heading">
      <div className="shell">
        <Reveal><p className="eyebrow !text-white/50">Renovation</p>
        <h2 id="transform-heading" className="display mt-5 max-w-3xl text-[clamp(2.6rem,6vw,5rem)]">The transformation</h2>
        <p className="mt-5 max-w-2xl text-lg text-white/65">Old rooms hold good bones. We keep what has character, replace what does not work, and let the light back in.</p></Reveal>
        <Reveal delay={.1} className="mt-12"><BeforeAfter/></Reveal>
      </div>
    </section>

    <section className="shell py-20 md:py-32" aria-labelledby="process-heading">
      <Reveal><p className="eyebrow">Our process</p>
      <h2 id="process-heading" className="display mt-5 max-w-4xl text-[clamp(2.6rem,6vw,5rem)]">From first conversation to final handover</h2></Reveal>
      <div className="mt-14"><Process/></div>
    </section>

    <section className="relative overflow-hidden" aria-labelledby="cta-heading">
      <Image src="https://res.cloudinary.com/d0kojcth/image/upload/v1798362048/forma/azure-retreat.webp" alt="Coastal architecture at dusk with warm light in the windows" fill sizes="100vw" className="object-cover"/>
      <div className="absolute inset-0 bg-charcoal/55" aria-hidden/>
      <div className="shell relative py-28 text-center text-white md:py-44">
        <Reveal>
          <h2 id="cta-heading" className="display text-[clamp(2.8rem,7vw,6rem)]">Have a project in mind?</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/80">Tell us what you are planning and we will help you take the first step.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link href="/quote" className="btn btn-primary !px-8 !py-4">Get a quote</Link>
            <Link href="/contact" className="btn btn-outline !px-8 !py-4">Contact our studio</Link>
          </div>
        </Reveal>
      </div>
    </section>
  </>);
}
