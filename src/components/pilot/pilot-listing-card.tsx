import Image from "next/image";
import Link from "next/link";
import type { PilotListing } from "@/data/pilot-listings";

const categoryLabels = {
  pg: "PG accommodation",
  flat: "Student flat",
  residential_mess: "Residential mess",
} as const;

const palettes = {
  pg: "from-[#dce9d7] via-[#e8eee2] to-[#c8d6c7]",
  flat: "from-[#e9dfcf] via-[#f1eadd] to-[#d8c8b2]",
  residential_mess: "from-[#dce7e8] via-[#e9eeee] to-[#c7d8d9]",
} as const;

const money = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function PilotListingCard({ listing }: { listing: PilotListing }) {
  const cover = listing.photos.find((photo) => photo.title === "Main bedroom view" && photo.isAvailable);

  return (
    <article className="overflow-hidden rounded-[24px] border border-line bg-paper shadow-[0_8px_30px_rgba(23,59,50,0.045)] transition hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(23,59,50,0.09)]">
      <Link href={`/pilot/${listing.slug}`} className="group block">
        <div className={`relative flex aspect-[4/3] flex-col justify-between overflow-hidden bg-gradient-to-br p-5 ${palettes[listing.category]}`}>
          {cover ? (
            <Image
              src={cover.fileName}
              alt={`AI-generated illustrative interior for ${listing.title}`}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition duration-700 group-hover:scale-[1.04]"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-[#102c25]/75 via-[#102c25]/15 to-[#102c25]/10" />
          <div className="absolute -right-8 -top-12 h-48 w-48 rounded-full border-[28px] border-white/20" />
          <div className="relative z-10 flex items-start justify-between gap-3">
            <span className="rounded-full border border-white/70 bg-white/85 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-forest">Sample listing</span>
            <span className="rounded-full bg-forest/90 px-3 py-1.5 text-[10px] font-bold text-white">Not bookable</span>
          </div>
          <div className="relative z-10 max-w-xs text-white">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/80">Illustrative accommodation concept</p>
            <p className="mt-2 text-2xl font-semibold leading-tight tracking-[-0.05em]">{listing.title}</p>
            <p className="mt-2 text-xs font-medium text-white/85">{listing.locality}, {listing.city}</p>
          </div>
          <span className="absolute bottom-5 right-5 z-10 rounded-full border border-white/70 bg-white/85 px-3 py-1.5 text-[10px] font-semibold text-forest">
            {cover ? "AI sample image" : "Image set pending"}
          </span>
        </div>
      </Link>
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-moss">{categoryLabels[listing.category]}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">Synthetic test data</span>
        </div>
        <p className="mt-3 text-sm text-muted">{listing.roomLabel} · {listing.occupancy}</p>
        <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">Sample monthly rent</p>
            <p className="mt-1 text-xl font-extrabold tracking-[-0.04em] text-forest">
              ₹{money.format(listing.rentInr)}
              <span className="ml-1 text-[11px] font-medium tracking-normal text-muted">/ {listing.rentalBasis === "per_bed" ? "bed" : "room"}</span>
            </p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-forest transition group-hover:bg-citrus" aria-hidden="true">↗</span>
        </div>
      </div>
    </article>
  );
}
