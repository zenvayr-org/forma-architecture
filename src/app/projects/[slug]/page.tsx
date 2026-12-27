export const revalidate = 60;
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import ProjectGallery from "@/components/projects/ProjectGallery";
import BeforeAfter from "@/components/home/BeforeAfter";
import Reveal from "@/components/animations/Reveal";
import { getProjectBySlug, getProjects, getRelatedProjects } from "@/services/content";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.filter((p) => p.publicationStatus === "published").map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: `${project.title} — ${project.location}`,
    description: project.description,
    openGraph: { title: `${project.title} · Forma Architecture`, description: project.description, images: [project.coverImage] },
  };
}
const materialSwatches: Record<string, string> = {
  "Exposed concrete": "linear-gradient(135deg,#b8b2a7,#8f897d)", "Natural limestone": "linear-gradient(135deg,#e6ddcb,#c9bda1)",
  "Oak wood": "linear-gradient(135deg,#b07a45,#7d5228)", "Glass": "linear-gradient(135deg,#bfd6d9,#7fa3a8)",
  "Travertine": "linear-gradient(135deg,#eadfc9,#cdbb98)", "Limewashed stone": "linear-gradient(135deg,#f0ead9,#d8cdb2)",
  "Iroko wood": "linear-gradient(135deg,#9a6a38,#66431f)", "Local stone": "linear-gradient(135deg,#a49a8c,#6f675c)",
  "Larch wood": "linear-gradient(135deg,#c08a52,#8a5a30)", "Dark bronze": "linear-gradient(135deg,#6b5138,#3d2d1e)",
  "Lime plaster": "linear-gradient(135deg,#f3eee2,#ddd2ba)", "Brushed brass": "linear-gradient(135deg,#d9b878,#a9823f)",
  "Rammed earth tones": "linear-gradient(135deg,#c49a72,#8f6544)", "Steel": "linear-gradient(135deg,#9aa0a3,#5f666a)",
  "Walnut wood": "linear-gradient(135deg,#7a5233,#4a2f1c)", "Leather": "linear-gradient(135deg,#a9744f,#74452a)",
};
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const all = (await getProjects()).filter((p) => p.publicationStatus === "published");
  const related = await getRelatedProjects(project);
  const next = all[(all.findIndex((p) => p.slug === slug) + 1) % all.length];
  const facts: [string, string][] = [
    ["Location", `${project.location}, ${project.country}`], ["Category", project.category],
    ["Year", String(project.year)], ["Area", project.area], ["Duration", project.duration],
    ["Style", project.architecturalStyle],
  ];
  return (<>
    <section className="relative flex h-[100svh] min-h-[600px] items-end overflow-hidden bg-charcoal text-white">
      <Image src={project.coverImage} alt={project.alt} fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" aria-hidden />
      <div className="shell relative pb-16 pt-40 md:pb-20">
        <Link href="/projects" className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-white/85 hover:text-primary">
          <ArrowLeft size={16} /> All projects
        </Link>
        <p className="text-[12px] font-semibold uppercase tracking-[.24em] text-white/85">
          {project.location}, {project.country} · {project.category} · {project.year}
        </p>
        <h1 className="display mt-3 text-[clamp(3.4rem,10vw,8rem)]">{project.title}</h1>
      </div>
    </section>

    <section className="shell py-20 md:py-28">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-7">
          <p className="eyebrow">Overview</p>
          <h2 className="display mt-5 text-[clamp(2.2rem,5vw,3.8rem)]">{project.architecturalStyle}, shaped by {project.location}.</h2>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">{project.description}</p>
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            <div><h3 className="display text-2xl">The challenge</h3><p className="mt-3 text-muted">{project.designChallenge}</p></div>
            <div><h3 className="display text-2xl">Our response</h3><p className="mt-3 text-muted">{project.designSolution}</p></div>
          </div>
        </Reveal>
        <Reveal delay={.1} className="lg:col-span-5">
          <dl className="border-t border-line">
            {facts.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                <dt className="text-sm uppercase tracking-[.16em] text-muted">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
            <div className="border-b border-line py-4">
              <dt className="text-sm uppercase tracking-[.16em] text-muted">Services</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {project.services.map((s) => (
                  <span key={s} className="rounded-full border border-line px-3 py-1 text-sm">{s}</span>
                ))}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-muted">Concept demonstration project by ZENVAYR.</p>
        </Reveal>
      </div>
    </section>

    <section className="shell pb-20 md:pb-28" aria-label={`${project.title} gallery`}>
      <Reveal><p className="eyebrow">Gallery</p>
      <h2 className="display mb-10 mt-5 text-[clamp(2.4rem,6vw,4.5rem)]">Light, material, place</h2></Reveal>
      <ProjectGallery images={project.galleryImages} title={project.title} />
    </section>

    <section className="bg-surface/60 py-20 md:py-24">
      <div className="shell">
        <Reveal><p className="eyebrow">Materials palette</p>
        <h2 className="display mt-5 text-[clamp(2.2rem,5vw,3.8rem)]">What it is made of</h2></Reveal>
        <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {project.materials.map((m) => (
            <figure key={m}>
              <div className="aspect-[4/3]" style={{ background: materialSwatches[m] ?? "#DEDCD6" }} aria-hidden />
              <figcaption className="mt-3 font-medium">{m}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>

    {project.beforeImage && project.afterImage && (
      <section className="bg-charcoal py-20 text-white md:py-28">
        <div className="shell">
          <Reveal><p className="eyebrow !text-white/50">Renovation</p>
          <h2 className="display mt-5 text-[clamp(2.4rem,6vw,4.5rem)]">The transformation</h2></Reveal>
          <div className="mt-12"><BeforeAfter image={project.afterImage} alt={`${project.title} after renovation, concept visualization`} /></div>
        </div>
      </section>
    )}

    <section className="shell py-20 md:py-28">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="img-zoom relative aspect-[16/10] overflow-hidden">
          <Image src={project.coverImage} alt={project.alt} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
        </div>
        <Reveal>
          <p className="eyebrow">Start yours</p>
          <h2 className="display mt-5 text-[clamp(2.4rem,6vw,4.5rem)]">Interested in a similar project?</h2>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Use {project.title} as your reference. Our quotation calculator will prefill the
            project type and style so you can explore a preliminary estimate in minutes.
          </p>
          <Link href={`/quote?project=${project.slug}`} className="btn btn-primary mt-8 !px-8 !py-4">
            Request a similar project <ArrowRight size={18} />
          </Link>
        </Reveal>
      </div>
    </section>

    {related.length > 0 && (
      <section className="shell pb-20 md:pb-28">
        <Reveal><p className="eyebrow">Continue exploring</p>
        <h2 className="display mb-10 mt-5 text-[clamp(2.4rem,6vw,4.5rem)]">Related projects</h2></Reveal>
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

    <Link href={`/projects/${next.slug}`} className="group relative block overflow-hidden bg-charcoal text-white" aria-label={`Next project: ${next.title}`}>
      <div className="relative h-[62svh] min-h-[420px]">
        <Image src={next.coverImage} alt={next.alt} fill sizes="100vw" className="object-cover opacity-80 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-95" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" aria-hidden />
        <div className="shell relative flex h-full flex-col justify-end pb-14">
          <p className="text-[12px] font-semibold uppercase tracking-[.24em] text-white/80">Next project</p>
          <p className="display mt-2 flex items-center gap-4 text-[clamp(3rem,9vw,6.5rem)]">
            {next.title} <ArrowUpRight className="text-primary transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" size={44} />
          </p>
          <p className="mt-2 text-white/75">{next.location}, {next.country} · {next.category}</p>
        </div>
      </div>
    </Link>
  </>);
}
