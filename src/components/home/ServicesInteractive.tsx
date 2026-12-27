"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Service } from "@/types";
export default function ServicesInteractive({services}:{services:Service[]}){
  const [active,setActive]=useState(0); const service=services[active];
  return (<div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
    <div className="relative hidden min-h-[560px] overflow-hidden lg:block">
      <AnimatePresence mode="popLayout">
        <motion.div key={service.image+service.slug} className="absolute inset-0" initial={{opacity:0,scale:1.04}} animate={{opacity:1,scale:1}} exit={{opacity:0}} transition={{duration:.7,ease:[.22,1,.36,1]}}>
          <Image src={service.image} alt={service.alt} fill sizes="50vw" className="object-cover"/>
        </motion.div>
      </AnimatePresence>
      <p className="absolute bottom-5 left-5 bg-charcoal/70 px-3 py-1.5 text-xs uppercase tracking-[.18em] text-white backdrop-blur">{service.id} — {service.title}</p>
    </div>
    <div>
      {services.map((s,i)=>(
        <div key={s.slug} className="border-t border-line last:border-b">
          <button onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} onClick={()=>setActive(i)} aria-expanded={active===i}
            className="flex w-full items-center gap-5 py-5 text-left md:py-6">
            <span className={`text-sm font-semibold tabular-nums ${active===i?"text-primary":"text-muted"}`}>{s.id}</span>
            <span className={`display flex-1 text-3xl transition-colors md:text-4xl ${active===i?"text-ink":"text-ink/55"}`}>{s.title}</span>
            <Plus size={20} className={`shrink-0 transition-transform duration-300 ${active===i?"rotate-45 text-primary":"text-muted"}`}/>
          </button>
          <AnimatePresence initial={false}>{active===i&&(
            <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} transition={{duration:.45,ease:[.22,1,.36,1]}} className="overflow-hidden">
              <div className="pb-6 pl-10 pr-2 md:pl-12">
                <div className="relative mb-4 aspect-[16/10] overflow-hidden lg:hidden"><Image src={s.image} alt={s.alt} fill sizes="100vw" className="object-cover"/></div>
                <p className="max-w-md text-muted">{s.description}</p>
                <Link href={`/quote?service=${s.slug}`} className="mt-3 inline-flex items-center gap-1.5 font-medium text-ink underline decoration-primary decoration-2 underline-offset-4 hover:text-primary-hover">Request this service <ArrowUpRight size={16}/></Link>
              </div>
            </motion.div>)}
          </AnimatePresence>
        </div>))}
    </div>
  </div>);
}
