"use client";

import { useState } from "react";
import type { PropertyPhoto } from "@/types/marketplace";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { Dialog } from "@/components/ui/primitives";

interface ImageGalleryProps {
  photos: PropertyPhoto[];
  propertyName: string;
}

export function ImageGallery({ photos, propertyName }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl border border-border bg-surface-subtle text-sm text-ink-muted">
        No property photographs uploaded yet.
      </div>
    );
  }

  const current = photos[activeIndex] ?? photos[0];
  const prev = () =>
    setActiveIndex((idx) => (idx === 0 ? photos.length - 1 : idx - 1));
  const next = () =>
    setActiveIndex((idx) => (idx === photos.length - 1 ? 0 : idx + 1));

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-border bg-surface-subtle">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="block aspect-[16/10] w-full cursor-zoom-in text-left"
          aria-label={`Open full view of ${current.alt}`}
        >
          <img
            src={current.url}
            alt={current.alt}
            className="h-full w-full object-cover"
          />
        </button>

        {photos.length > 1 ? (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/95 text-ink shadow-card hover:bg-surface cursor-pointer"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/95 text-ink shadow-card hover:bg-surface cursor-pointer"
            >
              <ChevronRightIcon />
            </button>
            <span className="absolute bottom-3 right-3 rounded-md bg-ink/75 px-2.5 py-1 text-xs font-medium text-white">
              {activeIndex + 1} / {photos.length}
            </span>
          </>
        ) : null}
      </div>

      {photos.length > 1 ? (
        <div
          role="list"
          aria-label="Property photo thumbnails"
          className="grid grid-cols-4 gap-2.5 sm:grid-cols-5"
        >
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View photo ${index + 1}: ${photo.alt}`}
              aria-current={index === activeIndex}
              className={`overflow-hidden rounded-lg border transition-all cursor-pointer ${
                index === activeIndex
                  ? "border-brand ring-2 ring-brand/25"
                  : "border-border opacity-80 hover:opacity-100"
              }`}
            >
              <img
                src={photo.url}
                alt={photo.alt}
                className="aspect-[4/3] w-full object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}

      <Dialog
        open={lightboxOpen}
        title={`${propertyName} — Photo ${activeIndex + 1} of ${photos.length}`}
        onClose={() => setLightboxOpen(false)}
      >
        <div className="space-y-3">
          <img
            src={current.url}
            alt={current.alt}
            className="max-h-[65vh] w-full rounded-lg object-contain bg-surface-subtle"
          />
          {current.caption ? (
            <p className="text-sm text-ink-secondary">{current.caption}</p>
          ) : null}
          {photos.length > 1 ? (
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={prev}
                className="inline-flex items-center gap-1 rounded-lg border border-border-strong px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-subtle cursor-pointer"
              >
                <ChevronLeftIcon className="h-3.5 w-3.5" />
                Previous
              </button>
              <button
                type="button"
                onClick={next}
                className="inline-flex items-center gap-1 rounded-lg border border-border-strong px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-subtle cursor-pointer"
              >
                Next
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}
        </div>
      </Dialog>
    </div>
  );
}
