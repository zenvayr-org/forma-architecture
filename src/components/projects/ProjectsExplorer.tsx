"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, LayoutGrid, List, Search, X } from "lucide-react";
import type { Project } from "@/types";

export default function ProjectsExplorer({ projects: serverProjects }: { projects: Project[] }) {
  const [projects, setProjects] = useState(serverProjects);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("forma-demo-state-v1");
      if (raw) {
        const demo = JSON.parse(raw);
        // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
        if (Array.isArray(demo.projects)) setProjects(demo.projects.filter((p: Project) => p.publicationStatus === "published"));
      }
    } catch { /* ignore */ }
  }, []);
  const router = useRouter(); const pathname = usePathname(); const params = useSearchParams();
  const category = params.get("category") ?? "All Projects";
  const query = params.get("q") ?? "";
  const view = params.get("view") === "list" ? "list" : "grid";
  const categories = useMemo(
    () => ["All Projects", ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects],
  );
  const filtered = projects.filter((p) => {
    const inCategory = category === "All Projects" || p.category === category;
    const q = query.trim().toLowerCase();
    const inSearch = !q || `${p.title} ${p.location} ${p.country}`.toLowerCase().includes(q);
    return inCategory && inSearch;
  });
  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (!v || v === "All Projects" || v === "grid") next.delete(k); else next.set(k, v);
    }
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  };
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-5 border-y border-line py-5">
        <nav aria-label="Filter projects by category" className="flex flex-wrap gap-x-7 gap-y-2">
          {categories.map((c) => (
            <button key={c} onClick={() => update({ category: c })} aria-pressed={category === c}
              className={`navlink text-[15px] ${category === c ? "font-semibold text-ink" : "text-muted hover:text-ink"}`}
              data-active={category === c}>{c}</button>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 border-b border-line pb-1.5 focus-within:border-primary">
            <Search size={17} className="text-muted" aria-hidden />
            <span className="sr-only">Search projects by name or location</span>
            <input value={query} onChange={(e) => update({ q: e.target.value || null })}
              placeholder="Search name or place" className="w-40 bg-transparent text-[15px] outline-none placeholder:text-muted/70" />
            {query && <button onClick={() => update({ q: null })} aria-label="Clear search"><X size={16} /></button>}
          </label>
          <div className="flex rounded-full border border-line p-1" role="group" aria-label="Change view">
            <button onClick={() => update({ view: "grid" })} aria-pressed={view === "grid"} aria-label="Grid view"
              className={`rounded-full p-2 transition ${view === "grid" ? "bg-charcoal text-white" : "text-muted hover:text-ink"}`}><LayoutGrid size={16} /></button>
            <button onClick={() => update({ view: "list" })} aria-pressed={view === "list"} aria-label="List view"
              className={`rounded-full p-2 transition ${view === "list" ? "bg-charcoal text-white" : "text-muted hover:text-ink"}`}><List size={16} /></button>
          </div>
        </div>
      </div>
      <p className="mt-6 text-sm uppercase tracking-[.18em] text-muted" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "project" : "projects"}
        {category !== "All Projects" && <> · {category}</>}{query && <> · “{query}”</>}
      </p>
      {filtered.length === 0 ? (
        <div className="py-24 text-center">
          <p className="display text-4xl">Nothing here — yet.</p>
          <p className="mx-auto mt-4 max-w-md text-muted">No projects match that combination. Try a different category or search.</p>
          <button onClick={() => router.replace(pathname, { scroll: false })} className="btn btn-dark mt-8">Clear filters</button>
        </div>
      ) : view === "grid" ? (
        <motion.div layout className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-12">
          <AnimatePresence mode="popLayout">
            {filtered.map((p, i) => (
              <motion.article key={p.slug} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .98 }}
                transition={{ duration: .55, ease: [.22, 1, .36, 1] }}
                className={i % 4 === 0 ? "md:col-span-7" : i % 4 === 1 ? "md:col-span-5 md:mt-20" : i % 4 === 2 ? "md:col-span-5" : "md:col-span-7 md:mt-20"}>
                <Link href={`/projects/${p.slug}`} className="group block" aria-label={`${p.title}, ${p.location}, ${p.category}`}>
                  <div className={`img-zoom relative overflow-hidden ${i % 4 === 0 || i % 4 === 3 ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
                    <Image src={p.coverImage} alt={p.alt} fill sizes="(max-width:768px) 100vw, 60vw" className="object-cover" />
                    <span className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-charcoal opacity-0 transition-all duration-300 group-hover:opacity-100"><ArrowUpRight size={19} /></span>
                  </div>
                  <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-ink/15 pt-4">
                    <h2 className="display text-3xl md:text-4xl">{p.title}</h2>
                    <span className="text-sm tabular-nums text-muted">{p.year}</span>
                  </div>
                  <p className="mt-1 text-[15px] text-muted">{p.location}, {p.country} · {p.category} · {p.architecturalStyle}</p>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.ul layout className="mt-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((p) => (
              <motion.li key={p.slug} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-t border-line last:border-b">
                <Link href={`/projects/${p.slug}`} className="group grid grid-cols-[96px_1fr_auto] items-center gap-5 py-5 sm:grid-cols-[160px_1fr_auto_auto_auto] sm:gap-8">
                  <span className="img-zoom relative block aspect-[16/10] overflow-hidden">
                    <Image src={p.coverImage} alt={p.alt} fill sizes="160px" className="object-cover" />
                  </span>
                  <span><span className="display block text-2xl sm:text-3xl">{p.title}</span>
                    <span className="text-sm text-muted sm:hidden">{p.location} · {p.year}</span></span>
                  <span className="hidden text-[15px] text-muted sm:block">{p.location}, {p.country}</span>
                  <span className="hidden text-[15px] text-muted md:block">{p.category} · {p.year}</span>
                  <span className="flex items-center gap-1.5 font-medium group-hover:text-primary-hover">View <ArrowUpRight size={17} /></span>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
