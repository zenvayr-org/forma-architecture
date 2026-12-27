"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
export default function BeforeAfter(){
  const [pos,setPos]=useState(52); const ref=useRef<HTMLDivElement>(null); const dragging=useRef(false);
  const update=(clientX:number)=>{ const r=ref.current?.getBoundingClientRect(); if(!r)return; setPos(Math.min(96,Math.max(4,((clientX-r.left)/r.width)*100))); };
  return (<div>
    <div ref={ref} role="group" aria-label="Before and after renovation comparison"
      className="relative aspect-[4/3] touch-none select-none overflow-hidden bg-charcoal sm:aspect-[16/8]"
      onPointerDown={e=>{dragging.current=true;(e.target as HTMLElement).setPointerCapture?.(e.pointerId);update(e.clientX);}}
      onPointerMove={e=>{if(dragging.current)update(e.clientX);}}
      onPointerUp={()=>{dragging.current=false;}} onPointerCancel={()=>{dragging.current=false;}}>
      <Image src="https://res.cloudinary.com/d0kojcth/image/upload/v1798362050/forma/maison-lumiere.webp" alt="Renovated apartment interior after transformation, concept visualization" fill sizes="100vw" className="object-cover" draggable={false}/>
      <div className="absolute inset-0 overflow-hidden" style={{clipPath:`inset(0 ${100-pos}% 0 0)`}}>
        <Image src="https://res.cloudinary.com/d0kojcth/image/upload/v1798362050/forma/maison-lumiere.webp" alt="" fill sizes="100vw" draggable={false} className="object-cover grayscale contrast-[.92] brightness-[.72] sepia-[.35]"/>
      </div>
      <span className="absolute left-4 top-4 bg-charcoal/70 px-3 py-1 text-xs font-semibold uppercase tracking-[.18em] text-white backdrop-blur">Before</span>
      <span className="absolute right-4 top-4 bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-[.18em] text-charcoal">After</span>
      <div className="absolute inset-y-0 w-px bg-white shadow-[0_0_20px_rgba(0,0,0,.5)]" style={{left:`${pos}%`}} aria-hidden>
        <span className="absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-charcoal shadow-lg"><ChevronsLeftRight size={22}/></span>
      </div>
      <input type="range" min={4} max={96} value={Math.round(pos)} onChange={e=>setPos(Number(e.target.value))}
        aria-label="Reveal after image" className="absolute inset-x-0 bottom-3 mx-auto w-[min(420px,80%)] accent-[#FF8A00]"/>
    </div>
    <p className="mt-3 text-sm text-muted">Concept visualization of the same space — drag, use touch, or the slider to compare.</p>
  </div>);
}
