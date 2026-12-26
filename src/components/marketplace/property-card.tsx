import Image from "next/image";
import Link from "next/link";
import type { PublicStay } from "@/lib/marketplace/public-stays";

const categoryLabels = {
  pg: "PG accommodation",
  flat: "Student flat",
  residential_mess: "Residential mess",
} as const;

const rentBasisLabels = {
  per_bed: "bed / month",
  per_room: "room / month",
  entire_property: "property / month",
} as const;

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function PropertyCard({ stay }: { stay: PublicStay }) {
  const startingUnit = stay.units[0];
  const available = stay.units.reduce((sum, unit) => sum + Number(unit.available_inventory || 0), 0);

  return (
    <Link
      href={`/properties/${stay.id}`}
      className="group overflow-hidden rounded-[26px] border border-line bg-paper shadow-[0_8px_30px_rgba(23,59,50,0.045)] transition duration-300 hover:-translate-y-1 hover:border-moss/35 hover:shadow-[0_18px_45px_rgba(23,59,50,0.11)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        {stay.coverImage ? (
          <Image
            src={stay.coverImage}
            alt={stay.photos[0]?.caption || `Accommodation at ${stay.title}`}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_20%_20%,#e5edda,transparent_45%),linear-gradient(135deg,#e8ece3,#dce7dc)] text-forest">
            <span className="text-4xl" aria-hidden="true">⌂</span>
            <span className="mt-2 text-xs font-semibold tracking-wide text-forest/65">Photos unavailable</span>
          </div>
        )}
        <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-forest shadow-sm backdrop-blur">
          {categoryLabels[stay.propertyType]}
        </span>
        {available > 0 ? (
          <span className="absolute bottom-4 left-4 rounded-full bg-forest px-3 py-1.5 text-[11px] font-semibold text-white">
            Availability listed
          </span>
        ) : null}
      </div>

      <div className="p-5 sm:p-6">
        <p className="text-xs font-semibold text-moss">
          {stay.locality}, {stay.city}
        </p>
        <h3 className="mt-2 text-lg font-bold leading-snug tracking-[-0.03em] text-ink transition-colors group-hover:text-moss">
          {stay.title}
        </h3>
        <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">Starting rent</p>
            <p className="mt-1 text-xl font-extrabold tracking-[-0.04em] text-forest">
              ₹{inr.format(Number(startingUnit?.base_rent_inr ?? 0))}
              <span className="ml-1 text-[11px] font-medium tracking-normal text-muted">
                / {rentBasisLabels[startingUnit?.rental_basis ?? "per_bed"]}
              </span>
            </p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-forest transition group-hover:bg-citrus" aria-hidden="true">
            ↗
          </span>
        </div>
      </div>
    </Link>
  );
}
