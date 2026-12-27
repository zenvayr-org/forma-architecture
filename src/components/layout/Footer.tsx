import Link from "next/link";
import { ArrowUp } from "lucide-react";
export default function Footer(){
  return (<footer className="bg-charcoal text-white">
    <div className="shell py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-8 border-b border-white/15 pb-12">
        <div><p className="display text-6xl md:text-8xl">Forma</p><p className="mt-4 max-w-md text-white/60">Architecture, interior design and construction — considered spaces, shaped by their surroundings.</p></div>
        <a href="#top" aria-label="Back to top" className="flex items-center gap-2 text-sm font-medium text-white/70 hover:text-primary">Back to top <span className="rounded-full border border-white/30 p-2"><ArrowUp size={16}/></span></a>
      </div>
      <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 text-[15px]">
        <nav aria-label="Footer"><p className="eyebrow !text-white/40 mb-4">Explore</p><ul className="space-y-2.5 text-white/75">{[["Projects","/projects"],["Services","/services"],["Studio","/studio"],["Contact","/contact"],["Get a quote","/quote"]].map(([l,h])=><li key={h}><Link className="hover:text-primary" href={h}>{l}</Link></li>)}</ul></nav>
        <div><p className="eyebrow !text-white/40 mb-4">Services</p><ul className="space-y-2.5 text-white/75">{["Architectural Design","Interior Design","Construction","Renovation","Landscape Design","3D Visualization"].map(s=><li key={s}><Link className="hover:text-primary" href="/services">{s}</Link></li>)}</ul></div>
        <div><p className="eyebrow !text-white/40 mb-4">Studio</p><address className="not-italic space-y-2.5 text-white/75"><p>Forma Studio (demonstration)<br/>Carrer de la Llum 12<br/>07001 Palma, Spain</p><p>+34 600 000 000<br/>hello@forma.example</p></address></div>
        <div><p className="eyebrow !text-white/40 mb-4">Legal</p><ul className="space-y-2.5 text-white/75"><li><Link className="hover:text-primary" href="/privacy">Privacy policy</Link></li><li><Link className="hover:text-primary" href="/terms">Terms</Link></li></ul></div>
      </div>
      <div className="flex flex-wrap justify-between gap-3 border-t border-white/15 pt-8 text-sm text-white/45">
        <p>© {new Date().getFullYear()} Forma Architecture. Concept portfolio website — demonstration content.</p>
        <p>Designed &amp; developed by <span className="font-semibold tracking-[.18em] text-white/70">ZENVAYR</span></p>
      </div>
    </div>
  </footer>);
}
