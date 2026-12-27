"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { loadState, saveState } from "@/lib/demo-store";
import type { Project } from "@/types";
import { inputCls, labelCls, PageTitle } from "./ui";
const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const blank: Project = {
  id: "", slug: "", title: "", category: "Residential", location: "", country: "", year: 2026,
  area: "", duration: "", architecturalStyle: "", materials: [], description: "",
  designChallenge: "", designSolution: "",
  coverImage: "https://res.cloudinary.com/d0kojcth/image/upload/v1798362047/forma/casa-oliva.webp",
  image: "", alt: "", galleryImages: [], featured: false, services: [],
  relatedProjects: [], publicationStatus: "draft",
};
export default function ProjectEditor({ id }: { id?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<Project>(blank);
  const [materials, setMaterials] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(!id);
  useEffect(() => {
    if (!id) return;
    const found = loadState().projects.find((p) => p.id === id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
    if (found) { setForm(found); setMaterials(found.materials.join(", ")); }
    setLoaded(true);
  }, [id]);
  const set = (patch: Partial<Project>) => setForm((f) => ({ ...f, ...patch }));
  const save = () => {
    if (!form.title.trim() || !form.location.trim() || !form.description.trim()) {
      setError("Project name, location and description are required."); return;
    }
    const state = loadState();
    const project: Project = {
      ...form, id: form.id || `p-${Date.now()}`, slug: form.slug || slugify(form.title),
      image: form.coverImage, alt: form.alt || form.title,
      materials: materials.split(",").map((m) => m.trim()).filter(Boolean),
      galleryImages: form.galleryImages.length ? form.galleryImages
        : [{ src: form.coverImage, alt: form.title, caption: "Principal view" }],
    };
    state.projects = id ? state.projects.map((p) => (p.id === id ? project : p)) : [project, ...state.projects];
    saveState(state);
    router.push("/admin/projects");
  };
  if (!loaded) return <p className="text-muted">Loading project…</p>;
  if (id && !form.id) return <p className="text-muted">Project not found. <Link href="/admin/projects" className="underline">Back to projects</Link></p>;
  const moveGallery = (i: number, dir: number) => {
    const next = [...form.galleryImages];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    set({ galleryImages: next });
  };
  return (<>
    <PageTitle title={id ? `Edit ${form.title}` : "New project"} sub="Published changes appear in the public gallery during this demo." />
    <div className="grid gap-8 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6 border border-line bg-white p-6 md:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block"><span className={labelCls}>Project name *</span>
            <input value={form.title} onChange={(e) => set({ title: e.target.value, slug: id ? form.slug : slugify(e.target.value) })} className={inputCls} /></label>
          <label className="block"><span className={labelCls}>Slug</span>
            <input value={form.slug} onChange={(e) => set({ slug: slugify(e.target.value) })} className={inputCls} /></label>
          <label className="block"><span className={labelCls}>Category</span>
            <select value={form.category} onChange={(e) => set({ category: e.target.value as Project["category"] })} className={inputCls}>
              {["Residential", "Hospitality", "Commercial", "Interior Design"].map((c) => <option key={c}>{c}</option>)}
            </select></label>
          <label className="block"><span className={labelCls}>Publication status</span>
            <select value={form.publicationStatus} onChange={(e) => set({ publicationStatus: e.target.value as Project["publicationStatus"] })} className={inputCls}>
              <option value="draft">Draft (hidden publicly)</option><option value="published">Published</option>
            </select></label>
          <label className="block"><span className={labelCls}>Location *</span>
            <input value={form.location} onChange={(e) => set({ location: e.target.value })} className={inputCls} /></label>
          <label className="block"><span className={labelCls}>Country</span>
            <input value={form.country} onChange={(e) => set({ country: e.target.value })} className={inputCls} /></label>
          <label className="block"><span className={labelCls}>Year</span>
            <input type="number" value={form.year} onChange={(e) => set({ year: parseInt(e.target.value, 10) || 2026 })} className={inputCls} /></label>
          <label className="block"><span className={labelCls}>Area</span>
            <input value={form.area} onChange={(e) => set({ area: e.target.value })} className={inputCls} placeholder="420 m²" /></label>
          <label className="block"><span className={labelCls}>Duration</span>
            <input value={form.duration} onChange={(e) => set({ duration: e.target.value })} className={inputCls} placeholder="18 months" /></label>
          <label className="block"><span className={labelCls}>Architectural style</span>
            <input value={form.architecturalStyle} onChange={(e) => set({ architecturalStyle: e.target.value })} className={inputCls} /></label>
        </div>
        <label className="block"><span className={labelCls}>Materials (comma separated)</span>
          <input value={materials} onChange={(e) => setMaterials(e.target.value)} className={inputCls} placeholder="Oak wood, Travertine, Glass" /></label>
        {([["description", "Description *", 4], ["designChallenge", "Design challenge", 3], ["designSolution", "Design solution", 3]] as const).map(([key, label, rows]) => (
          <label key={key} className="block"><span className={labelCls}>{label}</span>
            <textarea value={form[key]} rows={rows} onChange={(e) => set({ [key]: e.target.value })} className={inputCls} /></label>
        ))}
        <label className="flex items-center gap-3">
          <input type="checkbox" checked={!!form.featured} onChange={(e) => set({ featured: e.target.checked })} className="h-5 w-5 accent-[#FF8A00]" />
          Featured project (homepage Selected Works)
        </label>
        {error && <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-red-700">{error}</p>}
        <div className="flex gap-4">
          <button onClick={save} className="btn btn-primary !px-8">Save project</button>
          <Link href="/admin/projects" className="btn btn-dark">Cancel</Link>
        </div>
      </div>
      <aside className="space-y-6">
        <div className="border border-line bg-white p-6">
          <h2 className="display text-2xl">Cover image</h2>
          <div className="relative mt-4 aspect-[16/10] overflow-hidden">
            <Image src={form.coverImage} alt={form.alt || "Cover preview"} fill sizes="340px" className="object-cover" />
          </div>
          <label className="mt-4 block"><span className={labelCls}>Cover image URL</span>
            <input value={form.coverImage} onChange={(e) => set({ coverImage: e.target.value })} className={inputCls} /></label>
          <label className="mt-4 block"><span className={labelCls}>Alt text</span>
            <input value={form.alt} onChange={(e) => set({ alt: e.target.value })} className={inputCls} /></label>
        </div>
        <div className="border border-line bg-white p-6">
          <h2 className="display text-2xl">Gallery images</h2>
          <ul className="mt-4 space-y-3">
            {form.galleryImages.map((g, i) => (
              <li key={g.src + i} className="flex items-center gap-3">
                <span className="relative block h-12 w-16 shrink-0 overflow-hidden">
                  <Image src={g.src} alt={g.alt} fill sizes="64px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm">{g.caption}</span>
                <button onClick={() => moveGallery(i, -1)} aria-label="Move up" className="p-1 text-muted hover:text-ink"><ArrowUp size={16} /></button>
                <button onClick={() => moveGallery(i, 1)} aria-label="Move down" className="p-1 text-muted hover:text-ink"><ArrowDown size={16} /></button>
                <button onClick={() => set({ galleryImages: form.galleryImages.filter((_, j) => j !== i) })}
                  aria-label="Remove image" className="p-1 text-muted hover:text-red-600"><Trash2 size={16} /></button>
              </li>
            ))}
            {!form.galleryImages.length && <li className="text-sm text-muted">No gallery images yet — the cover will be used.</li>}
          </ul>
          <button onClick={() => set({ galleryImages: [...form.galleryImages, { src: form.coverImage, alt: form.title, caption: `View ${form.galleryImages.length + 1}` }] })}
            className="btn btn-dark mt-5 !px-5 !py-2.5 text-sm">Add cover as gallery image</button>
        </div>
      </aside>
    </div>
  </>);
}
