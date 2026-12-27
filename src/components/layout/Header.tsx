"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
const links=[["Projects","/projects"],["Services","/services"],["Studio","/studio"],["Contact","/contact"]];
export default function Header(){
  const pathname=usePathname(); const [scrolled,setScrolled]=useState(false); const [open,setOpen]=useState(false);
  useEffect(()=>{
    const onScroll=()=>setScrolled(window.scrollY > (pathname==="/" ? window.innerHeight*0.72 : 40));
    onScroll(); window.addEventListener("scroll",onScroll,{passive:true});
    return ()=>window.removeEventListener("scroll",onScroll);
  },[pathname]);
  useEffect(()=>{
    document.body.style.overflow=open?"hidden":"";
    const onKey=(e:KeyboardEvent)=>{ if(e.key==="Escape") setOpen(false); };
    window.addEventListener("keydown",onKey);
    return ()=>{ document.body.style.overflow=""; window.removeEventListener("keydown",onKey); };
  },[open]);
  if (pathname.startsWith("/admin")) return null;
  const lightHeroPage = pathname==="/" || pathname.startsWith("/projects/") || pathname.startsWith("/services/") || ["/services","/studio"].includes(pathname);
  const light=!scrolled && !open && lightHeroPage;
  return (<>
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled&&!open?"bg-cream/95 backdrop-blur-md shadow-[0_1px_0_#DEDCD6]":"bg-transparent"}`}>
      <div className={`shell flex items-center justify-between transition-all duration-500 ${scrolled?"py-3":"py-5 md:py-7"}`}>
        <Link href="/" aria-label="Forma Architecture home" className={`display text-[34px] md:text-[42px] leading-none transition-colors ${light?"text-white":"text-ink"}`}>Forma</Link>
        <nav aria-label="Primary" className={`hidden lg:flex items-center gap-10 ${light?"text-white":"text-ink"}`}>
          {links.map(([label,href])=><Link key={href} href={href} data-active={pathname.startsWith(href)} className="navlink">{label}</Link>)}
          <Link href="/quote" className="btn btn-primary !py-3">Get a quote</Link>
        </nav>
        <button onClick={()=>setOpen(!open)} aria-label={open?"Close menu":"Open menu"} aria-expanded={open} className={`lg:hidden p-2 -mr-2 ${light||open?"text-white":"text-ink"}`}>{open?<X size={28}/>:<Menu size={28}/>}</button>
      </div>
    </header>
    <AnimatePresence>{open&&(
      <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.35}} className="fixed inset-0 z-40 bg-charcoal text-white lg:hidden">
        <div className="shell flex h-full flex-col justify-center gap-2 pt-20">
          {links.map(([label,href],i)=>(
            <motion.div key={href} initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{delay:.08*i,duration:.5}}>
              <Link href={href} onClick={()=>setOpen(false)} className="display flex items-center justify-between border-b border-white/15 py-4 text-5xl">{label}<ArrowUpRight className="text-primary" size={30}/></Link>
            </motion.div>))}
          <Link href="/quote" onClick={()=>setOpen(false)} className="btn btn-primary mt-8 self-start !px-8 !py-4 text-base">Get a quote</Link>
          <p className="mt-10 text-sm text-white/50">Architecture · Interiors · Construction</p>
        </div>
      </motion.div>)}
    </AnimatePresence>
  </>);
}
