"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export type PropertyGalleryImage = {
  url: string;
  alt: string;
};

export default function PropertyGallery({ images }: { images: PropertyGalleryImage[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") setActiveIndex((current) => current === null ? null : (current + 1) % images.length);
      if (event.key === "ArrowLeft") setActiveIndex((current) => current === null ? null : (current - 1 + images.length) % images.length);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, images.length]);

  if (images.length === 0) {
    return <div className="flex min-h-64 items-center justify-center rounded-3xl border border-dashed border-[#cbd7c4] bg-[#edf2e7] p-8 text-center text-sm text-[#718078]">No approved property photos are available yet.</div>;
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {images.map((image, index) => (
          <button key={`${image.url}-${index}`} type="button" onClick={() => setActiveIndex(index)} aria-label={`Open photo ${index + 1}: ${image.alt}`} className={`group relative overflow-hidden rounded-2xl bg-[#edf2e7] text-left focus:outline-none focus:ring-2 focus:ring-[#82a94d] ${index === 0 ? "col-span-2 row-span-2 min-h-64 md:min-h-[420px]" : "min-h-32 md:min-h-[202px]"}`}>
            <Image src={image.url} alt={image.alt} fill unoptimized sizes={index === 0 ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 50vw, 25vw"} className="object-cover transition duration-300 group-hover:scale-[1.03]" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-8 text-left text-xs font-semibold text-white">{image.alt}</span>
          </button>
        ))}
      </div>
      {activeIndex !== null && images[activeIndex] && (
        <div role="dialog" aria-modal="true" aria-label="Property photo viewer" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" onClick={() => setActiveIndex(null)}>
          <button type="button" aria-label="Close photo viewer" onClick={() => setActiveIndex(null)} className="absolute right-5 top-5 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white hover:bg-white/25">Close ✕</button>
          <button type="button" aria-label="Previous photo" onClick={(event) => { event.stopPropagation(); setActiveIndex((activeIndex - 1 + images.length) % images.length); }} className="absolute left-3 rounded-full bg-white/15 px-4 py-3 text-xl text-white hover:bg-white/25 md:left-8">‹</button>
          <div className="relative h-[78vh] w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
            <Image src={images[activeIndex].url} alt={images[activeIndex].alt} fill unoptimized sizes="100vw" className="object-contain" priority />
            <p className="absolute -bottom-9 left-0 right-0 text-center text-sm text-white/80">{images[activeIndex].alt} · {activeIndex + 1} of {images.length}</p>
          </div>
          <button type="button" aria-label="Next photo" onClick={(event) => { event.stopPropagation(); setActiveIndex((activeIndex + 1) % images.length); }} className="absolute right-3 rounded-full bg-white/15 px-4 py-3 text-xl text-white hover:bg-white/25 md:right-8">›</button>
        </div>
      )}
    </>
  );
}
