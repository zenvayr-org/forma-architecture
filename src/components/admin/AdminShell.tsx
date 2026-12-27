"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3, Briefcase, FileText, FolderKanban, Inbox, LayoutDashboard,
  LogOut, Menu, PanelLeftClose, PanelLeftOpen, Settings, Tag, X,
} from "lucide-react";
import { resetState } from "@/lib/demo-store";
const NAV = [
  ["Dashboard", "/admin/dashboard", LayoutDashboard], ["Projects", "/admin/projects", FolderKanban],
  ["Inquiries", "/admin/inquiries", Inbox], ["Quotations", "/admin/quotes", FileText],
  ["Services", "/admin/services", Briefcase], ["Pricing", "/admin/pricing", Tag],
  ["Settings", "/admin/settings", Settings],
] as const;
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [userLabel, setUserLabel] = useState("");
  useEffect(() => {
    fetch("/api/auth/session").then((r) => r.json()).then((session) => {
      const ok = !!session?.user;
      setAuthed(ok);
      if (session?.user) setUserLabel(`${session.user.name ?? session.user.email} · ${session.user.role ?? ""}`);
      if (!ok && pathname !== "/admin/login") router.replace("/admin/login");
    }).catch(() => setAuthed(false));
  }, [pathname, router]);
  if (pathname === "/admin/login") return <>{children}</>;
  if (!authed) return <div className="flex min-h-screen items-center justify-center text-muted">Checking session…</div>;
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-6">
        {!collapsed && <Link href="/admin/dashboard" className="display text-3xl text-white">Forma</Link>}
        <button onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden rounded p-1.5 text-white/60 hover:text-primary lg:block">
          {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
        </button>
        <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded p-1.5 text-white/60 lg:hidden"><X size={20} /></button>
      </div>
      {!collapsed && <p className="px-5 pb-4 text-xs uppercase tracking-[.18em] text-white/40">Admin · Demo mode</p>}
      <nav aria-label="Admin" className="flex-1 space-y-1 px-3">
        {NAV.map(([label, href, Icon]) => {
          const active = pathname === href || (href !== "/admin/dashboard" && pathname.startsWith(href));
          return (
            <Link key={href} href={href} onClick={() => setMobileOpen(false)} title={collapsed ? label : undefined}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-medium transition ${active ? "bg-primary text-charcoal" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
              <Icon size={19} className="shrink-0" />{!collapsed && label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-white/10 px-3 py-4">
        <Link href="/" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-medium text-white/75 hover:bg-white/10 hover:text-white" title="View website">
          <BarChart3 size={19} className="shrink-0" />{!collapsed && "View website"}
        </Link>
        <button onClick={() => { if (window.confirm("Reset all demo data to the original fictional dataset?")) { resetState(); window.location.reload(); } }}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[15px] font-medium text-white/75 hover:bg-white/10 hover:text-white" title="Reset demo data">
          <Settings size={19} className="shrink-0" />{!collapsed && "Reset demo data"}
        </button>
        <button onClick={async () => { const { signOut } = await import("next-auth/react"); await signOut({ redirect: false }); router.replace("/admin/login"); }}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[15px] font-medium text-white/75 hover:bg-white/10 hover:text-white" title="Sign out">
          <LogOut size={19} className="shrink-0" />{!collapsed && "Sign out"}
        </button>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-cream">
      <aside className={`fixed inset-y-0 left-0 z-40 hidden bg-charcoal transition-all lg:block ${collapsed ? "w-[72px]" : "w-64"}`}>{sidebar}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button aria-label="Close menu overlay" className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-charcoal">{sidebar}</aside>
        </div>
      )}
      <div className={collapsed ? "lg:pl-[72px]" : "lg:pl-64"}>
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-cream/95 px-5 py-3.5 backdrop-blur lg:px-10">
          <button onClick={() => setMobileOpen(true)} aria-label="Open admin menu" className="rounded p-1.5 lg:hidden"><Menu size={22} /></button>
          <p className="text-sm text-muted"><span className="font-semibold text-primary-hover">Demo mode</span> · fictional browser-local data, not a real database</p>
          <span className="hidden text-sm font-medium sm:block">{userLabel}</span>
        </header>
        <main className="px-5 py-8 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
