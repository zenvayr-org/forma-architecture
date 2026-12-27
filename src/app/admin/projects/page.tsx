"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { loadState, saveState, type DemoState } from "@/lib/demo-store";
import { loadAdminState, apiMutate } from "@/lib/admin-api";
import { ConfirmButton, PageTitle, StatusBadge, inputCls } from "@/components/admin/ui";
export default function AdminProjectsPage() {
  const [state, setState] = useState<DemoState | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-local demo store hydration
  useEffect(() => { loadAdminState().then(setState).catch(() => setState(loadState())); }, []);
  const filtered = useMemo(() => {
    if (!state) return [];
    const list = state.projects.filter((p) =>
      (category === "All" || p.category === category) &&
      (status === "All" || p.publicationStatus === status) &&
      `${p.title} ${p.location}`.toLowerCase().includes(query.toLowerCase()));
    return [...list].sort((a, b) => sort === "title" ? a.title.localeCompare(b.title)
      : sort === "oldest" ? a.year - b.year : b.year - a.year);
  }, [state, query, category, status, sort]);
  if (!state) return <p className="text-muted">Loading projects…</p>;
  const perPage = 5;
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const rows = filtered.slice((page - 1) * perPage, page * perPage);
  const update = (next: DemoState) => { saveState(next); setState({ ...next }); };
  return (<>
    <PageTitle title="Projects" sub="Published projects appear in the public gallery during this demo."
      action={<Link href="/admin/projects/new" className="btn btn-primary"><Plus size={17} /> Add project</Link>} />
    <div className="mb-6 flex flex-wrap gap-3">
      <label className="flex min-w-56 flex-1 items-center gap-2 border border-line bg-white px-3.5">
        <Search size={17} className="text-muted" /><span className="sr-only">Search projects</span>
        <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search title or location"
          className="w-full py-2.5 outline-none" /></label>
      <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className={`${inputCls} !w-auto`} aria-label="Category filter">
        {["All", "Residential", "Hospitality", "Commercial", "Interior Design"].map((c) => <option key={c}>{c}</option>)}
      </select>
      <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={`${inputCls} !w-auto`} aria-label="Status filter">
        <option value="All">All statuses</option><option value="published">Published</option><option value="draft">Draft</option>
      </select>
      <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${inputCls} !w-auto`} aria-label="Sort projects">
        <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="title">Title A–Z</option>
      </select>
    </div>
    <div className="overflow-x-auto border border-line bg-white">
      <table className="w-full min-w-[760px] text-left text-[15px]">
        <thead><tr className="border-b border-line text-sm uppercase tracking-wide text-muted">
          <th className="px-5 py-4">Project</th><th className="px-5 py-4">Category</th><th className="px-5 py-4">Year</th>
          <th className="px-5 py-4">Status</th><th className="px-5 py-4">Actions</th></tr></thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className="border-b border-line last:border-0">
              <td className="px-5 py-4"><span className="flex items-center gap-4">
                <span className="relative block h-12 w-[72px] shrink-0 overflow-hidden">
                  <Image src={p.coverImage} alt="" fill sizes="72px" className="object-cover" /></span>
                <span><span className="block font-semibold">{p.title}</span>
                <span className="text-sm text-muted">{p.location}, {p.country}{p.featured ? " · Featured" : ""}</span></span></span></td>
              <td className="px-5 py-4">{p.category}</td><td className="px-5 py-4">{p.year}</td>
              <td className="px-5 py-4"><StatusBadge status={p.publicationStatus} /></td>
              <td className="px-5 py-4"><span className="flex items-center gap-1">
                <Link href={`/projects/${p.slug}`} aria-label={`Preview ${p.title}`} className="rounded p-2 text-muted hover:text-primary-hover"><Eye size={18} /></Link>
                <Link href={`/admin/projects/${p.id}/edit`} aria-label={`Edit ${p.title}`} className="rounded p-2 text-muted hover:text-primary-hover"><Pencil size={18} /></Link>
                <button onClick={() => { apiMutate(`/api/admin/projects/${p.id}/${p.publicationStatus === "published" ? "unpublish" : "publish"}`, "POST").catch(() => undefined); update({ ...state, projects: state.projects.map((x) => x.id === p.id
                  ? { ...x, publicationStatus: x.publicationStatus === "published" ? "draft" as const : "published" as const } : x) }); }}
                  className="rounded px-2 py-1 text-sm font-medium text-muted hover:text-primary-hover">
                  {p.publicationStatus === "published" ? "Unpublish" : "Publish"}</button>
                <ConfirmButton label={<Trash2 size={18} />} confirmText={`Delete ${p.title}? It will be archived (soft delete) and can be restored.`}
                  className="rounded p-2 text-muted hover:text-red-600"
                  onConfirm={() => { apiMutate(`/api/admin/projects/${p.id}`, "DELETE").catch(() => undefined); update({ ...state, projects: state.projects.filter((x) => x.id !== p.id) }); }} />
              </span></td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={5} className="px-5 py-10 text-center text-muted">No projects match.</td></tr>}
        </tbody>
      </table>
    </div>
    <div className="mt-5 flex items-center justify-between">
      <p className="text-sm text-muted">{filtered.length} project(s) · page {page} of {pages}</p>
      <div className="flex gap-2">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn btn-dark !px-4 !py-2 text-sm disabled:opacity-40">Previous</button>
        <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="btn btn-dark !px-4 !py-2 text-sm disabled:opacity-40">Next</button>
      </div>
    </div>
  </>);
}
