"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
const slides=[
  {slug:"casa-oliva",title:"Casa Oliva",place:"Mallorca, Spain",category:"Residential Architecture",image:"https://res.cloudinary.com/d0kojcth/image/upload/v1798362047/forma/casa-oliva.webp",alt:"Modern Mediterranean villa with exposed concrete, wood, glass and olive trees in golden-hour light"},
  {slug:"azure-retreat",title:"Azure Retreat",place:"Menorca, Spain",category:"Hospitality Architecture",image:"https://res.cloudinary.com/d0kojcth/image/upload/v1798362048/forma/azure-retreat.webp",alt:"Luxury coastal retreat in warm evening light"},
  {slug:"alpine-house",title:"Alpine House",place:"Dolomites, Italy",category:"Residential Architecture",image:"https://res.cloudinary.com/d0kojcth/image/upload/v1798362049/forma/alpine-house.webp",alt:"Contemporary mountain residence in the Dolomites"},
];
const DURATION=6500;
export default function Hero(){
  const [index,setIndex]=useState(0); const [paused,setPaused]=useState(false);
  const reduce=useReducedMotion(); const touchX=useRef<number|null>(null);
  const go=useCallback((dir:number)=>{ setPaused(true); setIndex(i=>(i+dir+slides.length)%slides.length); },[]);
  useEffect(()=>{
    if(paused||reduce) return;
    const id=setTimeout(()=>setIndex(i=>(i+1)%slides.length),DURATION);
    return ()=>clearTimeout(id);
  },[index,paused,reduce]);
  const slide=slides[index];
  return (
  <section id="top" aria-label="Featured projects" tabIndex={0}
    onKeyDown={e=>{ if(e.key==="ArrowRight")go(1); if(e.key==="ArrowLeft")go(-1); }}
    onTouchStart={e=>{touchX.current=e.touches[0].clientX;}}
    onTouchEnd={e=>{ if(touchX.current===null)return; const dx=e.changedTouches[0].clientX-touchX.current; if(Math.abs(dx)>48)go(dx<0?1:-1); touchX.current=null; }}
    className="relative h-[100svh] min-h-[600px] overflow-hidden bg-charcoal text-white outline-none">
    <AnimatePresence mode="popLayout">
      <motion.div key={slide.image} className="absolute inset-0" initial={{opacity:0.92}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduce?0:1.2,ease:"easeInOut"}}>
        <motion.div className="absolute inset-0" initial={{scale:reduce?1:1.06}} animate={{scale:1}} transition={{duration:reduce?0:7,ease:"linear"}}>
          <Image src={slide.image} alt={slide.alt} fill priority={index===0} sizes="100vw" className="object-cover object-[62%_center] md:object-center"/>
        </motion.div>
      </motion.div>
    </AnimatePresence>
    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" aria-hidden />
    <div className="shell relative z-10 flex h-full flex-col justify-end pb-24 md:pb-16">
      <AnimatePresence mode="wait">
        <motion.div key={slide.title} initial={{opacity:0,y:26}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-14}} transition={{duration:.7,ease:[.22,1,.36,1]}} className="max-w-3xl">
          <p className="text-[12px] font-semibold uppercase tracking-[.24em] text-white/85">{slide.place} &nbsp;·&nbsp; {slide.category}</p>
          <h1 className="display mt-3 text-[clamp(3.4rem,9vw,7.5rem)]">{slide.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Link href={`/projects/${slide.slug}`} className="group inline-flex items-center gap-2 border-b border-white/60 pb-1 font-medium hover:border-primary hover:text-primary">View project <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/></Link>
            <Link href="/quote" className="btn btn-primary lg:hidden">Get a quote</Link>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="mt-10 flex items-end justify-between gap-6">
        <div className="flex items-center gap-4 text-sm tabular-nums">
          <span>{String(index+1).padStart(2,"0")} <span className="text-white/50">/ {String(slides.length).padStart(2,"0")}</span></span>
          <span className="relative block h-px w-24 overflow-hidden bg-white/30 sm:w-36">
            {!paused&&!reduce&&<motion.span key={index} className="absolute inset-y-0 left-0 bg-primary" initial={{width:"0%"}} animate={{width:"100%"}} transition={{duration:DURATION/1000,ease:"linear"}}/>}
            {(paused||reduce)&&<span className="absolute inset-y-0 left-0 bg-primary" style={{width:`${((index+1)/slides.length)*100}%`}}/>}
          </span>
        </div>
        <div className="hidden items-center gap-2 text-[11px] uppercase tracking-[.2em] text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,.55)] md:flex"><span className="block h-8 w-px animate-pulse bg-white/80"/> Scroll</div>
        <div className="flex items-center gap-2">
          <button onClick={()=>setPaused(p=>!p)} aria-label={paused?"Resume automatic slides":"Pause automatic slides"} className="rounded-full border border-white/40 p-3 backdrop-blur-sm transition hover:border-primary hover:text-primary">{paused?<Play size={17}/>:<Pause size={17}/>}</button>
          <button onClick={()=>go(-1)} aria-label="Previous project" className="rounded-full border border-white/40 p-3 backdrop-blur-sm transition hover:border-primary hover:text-primary"><ArrowLeft size={17}/></button>
          <button onClick={()=>go(1)} aria-label="Next project" className="rounded-full border border-white/40 p-3 backdrop-blur-sm transition hover:border-primary hover:text-primary"><ArrowRight size={17}/></button>
        </div>
      </div>
    </div>
  </section>);
}
