import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
export const metadata: Metadata = {
  title: "Studio",
  description: "Forma Architecture — a studio for thoughtful spaces and considered details.",
};
const values = [
  ["Belonging", "A building should feel like it grew from its place — its light, materials and landscape — not landed on it."],
  ["Craft", "Details are where architecture becomes real. We draw them, sample them and build them with people who care."],
  ["Honesty", "Clear budgets, clear programmes, clear drawings. No surprises dressed up as process."],
  ["Longevity", "We favour materials and plans that age well, so spaces improve with use instead of dating."],
];
const disciplines = [
  ["Architecture", "Site strategy, planning, technical design and construction documents."],
  ["Interior Design", "Layouts, joinery, lighting and material palettes for homes and hospitality."],
  ["Construction", "Site management, cost control and quality inspection through handover."],
  ["Landscape", "Terraces, courtyards and planting that complete the architecture."],
  ["Visualization", "Photoreal imagery and film that let clients decide with confidence."],
];
const method = [
  ["Listen", "Every project starts with how people actually live and work — not with a style."],
  ["Study the place", "Sun, wind, views, neighbours and local material traditions shape the first sketches."],
  ["Design in the open", "You see options as models and cinematic views, with costs attached, before anything is fixed."],
  ["Build with care", "The designers stay involved on site until the last handle is fitted."],
];
export default function StudioPage() {
  return (<>
    <section className="relative flex min-h-[92svh] items-end overflow-hidden bg-charcoal text-white">
      <Image src="https://res.cloudinary.com/d0kojcth/image/upload/v1798362052/forma/studio.webp"
        alt="Architecture studio with scale models, drawings and material samples in natural light"
        fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/35" aria-hidden />
      <div className="shell relative pb-16 pt-44 md:pb-24">
        <Reveal>
          <p className="eyebrow !text-white/70">The studio</p>
          <h1 className="display mt-5 max-w-4xl text-[clamp(3rem,8vw,6.5rem)]">Thoughtful spaces. Considered details.</h1>
        </Reveal>
      </div>
    </section>
    <section className="shell grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:gap-20">
      <Reveal className="lg:col-span-7">
        <p className="eyebrow">Who we are</p>
        <p className="display mt-6 text-[clamp(1.9rem,4.5vw,3.2rem)] leading-snug">
          Forma brings architecture, interior design and construction together in one studio —
          so the idea you fall in love with is the building you actually receive.
        </p>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">
          We work on homes, retreats, galleries and restaurants across the Mediterranean.
          Each project begins with its place: the quality of light, the materials nearby,
          and the daily rituals of the people who will use it. From there we design slowly
          and build carefully.
        </p>
        <p className="mt-4 max-w-2xl text-muted">
          This website is a concept portfolio created by ZENVAYR to demonstrate premium
          web development for architecture and construction companies.
        </p>
      </Reveal>
      <Reveal delay={.1} className="lg:col-span-5">
        <div className="img-zoom relative aspect-[4/5] overflow-hidden">
          <Image src="https://res.cloudinary.com/d0kojcth/image/upload/c_fill,w_1200,h_1500,g_auto/v1798362047/forma/casa-oliva.webp"
            alt="Casa Oliva villa detail in golden-hour light" fill sizes="(max-width:1024px) 100vw, 40vw" className="object-cover" />
        </div>
        <p className="mt-3 text-sm text-muted">Casa Oliva, Mallorca — concept project.</p>
      </Reveal>
    </section>
    <section className="bg-surface/60 py-20 md:py-28">
      <div className="shell">
        <Reveal><p className="eyebrow">Design philosophy</p>
        <h2 className="display mt-5 max-w-3xl text-[clamp(2.4rem,6vw,4.5rem)]">What we believe</h2></Reveal>
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(([title, text], i) => (
            <Reveal key={title} delay={i * .06}>
              <p className="display text-4xl text-primary-hover">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="display mt-4 text-3xl">{title}</h3>
              <p className="mt-3 text-muted">{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
    <section className="shell grid gap-14 py-20 md:py-28 lg:grid-cols-2 lg:gap-20">
      <Reveal>
        <p className="eyebrow">How we work</p>
        <h2 className="display mt-5 text-[clamp(2.4rem,6vw,4.5rem)]">Methodology</h2>
        <ol className="mt-10">
          {method.map(([title, text], i) => (
            <li key={title} className="flex gap-6 border-t border-line py-6 last:border-b">
              <span className="display text-3xl text-primary-hover">{String(i + 1).padStart(2, "0")}</span>
              <div><h3 className="display text-2xl">{title}</h3><p className="mt-1.5 text-muted">{text}</p></div>
            </li>
          ))}
        </ol>
      </Reveal>
      <Reveal delay={.08}>
        <p className="eyebrow">Disciplines</p>
        <h2 className="display mt-5 text-[clamp(2.4rem,6vw,4.5rem)]">One team, five crafts</h2>
        <ul className="mt-10">
          {disciplines.map(([title, text]) => (
            <li key={title} className="border-t border-line py-6 last:border-b">
              <h3 className="display text-2xl">{title}</h3><p className="mt-1.5 text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
    <section className="relative overflow-hidden bg-charcoal text-white">
      <Image src="https://res.cloudinary.com/d0kojcth/image/upload/v1798362048/forma/azure-retreat.webp"
        alt="Azure Retreat at dusk" fill sizes="100vw" className="object-cover opacity-60" />
      <div className="shell relative py-24 md:py-36">
        <Reveal>
          <p className="eyebrow !text-white/60">Materials & environment</p>
          <h2 className="display mt-5 max-w-3xl text-[clamp(2.4rem,6vw,4.5rem)]">Built from what the place offers.</h2>
          <p className="mt-6 max-w-2xl text-lg text-white/80">
            Stone from the valley, timber from managed forests, lime instead of plastic paint.
            We design for shade, breeze and thermal mass first, so buildings need less energy
            for their whole life — not as a badge, but as good architecture.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/quote" className="btn btn-primary !px-8 !py-4">Book a consultation <ArrowRight size={18} /></Link>
            <Link href="/projects" className="btn btn-outline !px-8 !py-4">See the work</Link>
          </div>
        </Reveal>
      </div>
    </section>
  </>);
}
