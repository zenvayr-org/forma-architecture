"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const stages=[
  ["01","Consultation","We listen first — how you live, what the site offers, and what success looks like for you."],
  ["02","Design and Planning","Concepts become drawings, materials and a clear, honest plan for cost and time."],
  ["03","Construction","Our own team builds what we designed, with one point of responsibility throughout."],
  ["04","Handover","We walk every room with you, resolve the final details, and hand over the keys."],
];
export default function Process(){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx=gsap.context(()=>{
      gsap.fromTo(".process-line",{scaleX:0},{scaleX:1,transformOrigin:"left",ease:"none",
        scrollTrigger:{trigger:ref.current,start:"top 75%",end:"bottom 55%",scrub:1}});
      gsap.from(".process-stage",{opacity:0,y:30,stagger:.14,duration:.8,ease:"power3.out",
        scrollTrigger:{trigger:ref.current,start:"top 78%"}});
    },ref);
    return ()=>ctx.revert();
  },[]);
  return (<div ref={ref} className="relative">
    <div className="process-line absolute left-0 top-[7px] hidden h-px w-full bg-primary lg:block" aria-hidden/>
    <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
      {stages.map(([n,t,d])=>(
        <article key={n} className="process-stage relative border-t border-line pt-6 lg:border-t-0 lg:pt-10">
          <span className="absolute -top-[7px] left-0 hidden h-[15px] w-[15px] rounded-full border-2 border-primary bg-cream lg:block" aria-hidden/>
          <p className="text-sm font-semibold text-primary">{n}</p>
          <h3 className="display mt-2 text-3xl">{t}</h3>
          <p className="mt-3 max-w-xs text-muted">{d}</p>
        </article>))}
    </div>
  </div>);
}
