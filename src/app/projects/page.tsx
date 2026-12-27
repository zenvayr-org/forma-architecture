export const revalidate = 60;
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import ProjectsExplorer from "@/components/projects/ProjectsExplorer";
import Reveal from "@/components/animations/Reveal";
import { getProjects } from "@/services/content";
export const metadata: Metadata = {
  title: "Projects",
  description: "Forma Architecture concept projects — homes, retreats, galleries and restaurants shaped by their surroundings.",
};
export default async function ProjectsPage() {
  const projects = (await getProjects()).filter((p) => p.publicationStatus === "published");
  return (<>
    <section className="shell pb-14 pt-36 md:pb-20 md:pt-48">
      <Reveal>
        <p className="eyebrow">Portfolio</p>
        <h1 className="display mt-5 text-[clamp(3.2rem,9vw,7rem)]">Our Projects</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">
          Six concept projects across Spain, Italy and Portugal — each one shaped by its
          landscape, its materials and the people who use it every day.
        </p>
      </Reveal>
    </section>
    <section className="shell pb-20 md:pb-28">
      <Suspense fallback={<p className="py-16 text-muted">Loading projects…</p>}>
        <ProjectsExplorer projects={projects} />
      </Suspense>
    </section>
    <section className="bg-charcoal py-20 text-white md:py-28">
      <div className="shell flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="eyebrow !text-white/50">Your project next</p>
          <h2 className="display mt-5 max-w-2xl text-[clamp(2.4rem,6vw,4.5rem)]">Seen something you like?</h2>
          <p className="mt-4 max-w-xl text-white/65">Tell us about your site or space and we will prepare a preliminary estimate.</p>
        </div>
        <Link href="/quote" className="btn btn-primary !px-8 !py-4">Get a quote</Link>
      </div>
    </section>
  </>);
}
