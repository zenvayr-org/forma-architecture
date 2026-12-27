"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import type { GalleryImage } from "@/types";

export default function ProjectGallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const step = useCallback((dir: number) => {
    setZoom(1);
    setOpen((i) => (i === null ? i : (i + dir + images.length) % images.length));
  }, [images.length]);
  useEffect(() => {
    if (open === null) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(2.5, z + .5));
      if (e.key === "-") setZoom((z) => Math.max(1, z - .5));
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open, step]);
  const layouts = ["md:col-span-12 aspect-[16/8]", "md:col-span-5 aspect-[4/5]", "md:col-span-7 aspect-[16/11] md:mt-16", "md:col-span-12 aspect-[16/7]"];
  return (<>
    <div className="grid gap-6 md:grid-cols-12 md:gap-8">
      {images.map((img, i) => (
        <figure key={img.src + i} className={layouts[i % layouts.length]}>
          <button onClick={() => { setOpen(i); setZoom(1); }} aria-label={`Open ${img.caption} image of ${title} fullscreen`}
            className="img-zoom group relative block h-full w-full overflow-hidden">
            <Image src={img.src} alt={img.alt} fill sizes="(max-width:768px) 100vw, 80vw" className="object-cover" />
            <span className="absolute bottom-4 right-4 flex items-center gap-2 bg-charcoal/70 px-3 py-1.5 text-xs uppercase tracking-[.16em] text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
              <Expand size={14} /> {img.caption}
            </span>
          </button>
        </figure>
      ))}
    </div>
    <AnimatePresence>
      {open !== null && (
        <motion.div role="dialog" aria-modal="true" aria-label={`${title} image gallery`}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex flex-col bg-charcoal/97 text-white"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { if (touchX.current === null) return; const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1); touchX.current = null; }}>
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <p className="text-sm tabular-nums">{open + 1} / {images.length} · {images[open].caption}</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setZoom((z) => Math.max(1, z - .5))} aria-label="Zoom out" className="rounded-full border border-white/30 p-2.5 hover:border-primary hover:text-primary"><ZoomOut size={18} /></button>
              <button onClick={() => setZoom((z) => Math.min(2.5, z + .5))} aria-label="Zoom in" className="rounded-full border border-white/30 p-2.5 hover:border-primary hover:text-primary"><ZoomIn size={18} /></button>
              <button ref={closeRef} onClick={() => setOpen(null)} aria-label="Close gallery" className="rounded-full border border-white/30 p-2.5 hover:border-primary hover:text-primary"><X size={18} /></button>
            </div>
          </div>
          <div className="relative flex-1 overflow-hidden">
            <AnimatePresence mode="popLayout">
              <motion.div key={open} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .4 }} className="absolute inset-0">
                <div className="absolute inset-4 transition-transform duration-500 sm:inset-8" style={{ transform: `scale(${zoom})` }}>
                  <Image src={images[open].src} alt={images[open].alt} fill sizes="100vw" className="object-contain" priority />
                </div>
              </motion.div>
            </AnimatePresence>
            <button onClick={() => step(-1)} aria-label="Previous image" className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-charcoal/50 p-3 backdrop-blur hover:border-primary hover:text-primary"><ChevronLeft size={20} /></button>
            <button onClick={() => step(1)} aria-label="Next image" className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-charcoal/50 p-3 backdrop-blur hover:border-primary hover:text-primary"><ChevronRight size={20} /></button>
          </div>
          <p className="px-5 py-4 text-center text-sm text-white/60">{images[open].alt}</p>
        </motion.div>
      )}
    </AnimatePresence>
  </>);
}
