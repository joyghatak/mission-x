import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPilotListing, pilotListings } from "@/data/pilot-listings";

export const metadata: Metadata = {
  title: "Sample accommodation details",
};

const money = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function generateStaticParams() {
  return pilotListings.map((listing) => ({ slug: listing.slug }));
}

export default async function PilotListingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = getPilotListing(slug);
  if (!listing) notFound();

  const availablePhotoCount = listing.photos.filter((photo) => photo.isAvailable).length;

  return (
    <article className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
      <Link href="/pilot" className="text-xs font-bold text-moss hover:text-forest">← Back to sample catalogue</Link>
      <div className="mt-7 rounded-[24px] border border-[#ead9ad] bg-[#fff9e9] p-5 sm:p-6">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#866a2c]">Illustrative pilot listing · not bookable</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest sm:text-4xl">{listing.title}</h1>
        <p className="mt-2 text-sm font-medium text-muted">{listing.locality}, {listing.city} · {listing.category.replace("_", " ")}</p>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[#6d6149]">
          This is a fictional sample used to test the Mission X interface. It does not identify a real property, owner or current vacancy. The images shown are AI-generated illustrations, not photographs of this neighbourhood or a specific building.
        </p>
      </div>
      <section className="mt-9">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-moss">Illustrative image gallery</p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-forest">Six planned image angles</h2>
          </div>
          <span className="text-xs font-semibold text-muted">{availablePhotoCount} of 6 images currently available</span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {listing.photos.map((photo, index) => (
            <div key={photo.fileName} className="overflow-hidden rounded-[20px] border border-line bg-paper">
              {photo.isAvailable ? (
                <div className="relative aspect-[4/3] bg-sand">
                  <Image
                    src={photo.fileName}
                    alt={`AI-generated illustrative ${photo.title.toLowerCase()} for ${listing.title}`}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-forest">AI illustration</span>
                </div>
              ) : (
                <div className={`flex aspect-[4/3] flex-col justify-between bg-gradient-to-br p-5 ${index % 3 === 0 ? "from-[#dce9d7] to-[#bfcfbd]" : index % 3 === 1 ? "from-[#eee5d6] to-[#d4c5ae]" : "from-[#dce7e8] to-[#b9ced0]"}`}>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-forest/65">Image {String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="text-lg font-bold text-forest">{photo.title}</p>
                    <p className="mt-1 text-xs text-forest/70">{photo.timeOfDay}</p>
                  </div>
                  <p className="text-[10px] font-semibold text-forest/60">Image pending generation</p>
                </div>
              )}
              <div className="p-4">
                <p className="text-sm font-bold text-ink">{photo.title}</p>
                <p className="mt-1 text-xs leading-6 text-muted">{photo.scene}</p>
                <p className="mt-2 break-all text-[10px] font-medium text-moss">{photo.fileName}</p>
              </div>
            </div>
          ))}
        </div>
        {availablePhotoCount < 6 ? (
          <p className="mt-4 rounded-xl border border-[#ead9ad] bg-[#fff9e9] p-4 text-xs leading-6 text-[#6d6149]">
            This image set is incomplete. Missing views remain visibly marked as pending; unclassified images are not assigned to this concept.
          </p>
        ) : null}
      </section>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
        <section>
          <h2 className="text-xl font-bold tracking-tight text-forest">About this sample concept</h2>
          <p className="mt-4 text-sm leading-8 text-muted">{listing.description}</p>
          <div className="mt-8">
            <h3 className="text-base font-bold text-forest">Sample facilities</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {listing.amenities.map((amenity) => <span key={amenity} className="rounded-full border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink">{amenity}</span>)}
            </div>
          </div>
        </section>
        <aside className="h-fit rounded-[24px] border border-line bg-paper p-6 shadow-[0_8px_30px_rgba(23,59,50,0.045)]">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Fictional monthly rent</p>
          <p className="mt-2 text-3xl font-extrabold tracking-[-0.05em] text-forest">₹{money.format(listing.rentInr)}</p>
          <p className="mt-1 text-xs text-muted">per {listing.rentalBasis === "per_bed" ? "bed" : "room"} / month · sample value only</p>
          <div className="my-6 border-t border-line" />
          <dl className="space-y-3 text-sm">
            <div><dt className="text-xs text-muted">Room arrangement</dt><dd className="mt-1 font-semibold text-ink">{listing.roomLabel}</dd></div>
            <div><dt className="text-xs text-muted">Occupancy</dt><dd className="mt-1 font-semibold text-ink">{listing.occupancy}</dd></div>
            <div><dt className="text-xs text-muted">Sample availability</dt><dd className="mt-1 font-semibold text-ink">{listing.sampleAvailability}</dd></div>
            <div><dt className="text-xs text-muted">Meal plan</dt><dd className="mt-1 font-semibold text-ink">{listing.mealPlan}</dd></div>
            <div><dt className="text-xs text-muted">Furnishing</dt><dd className="mt-1 font-semibold text-ink">{listing.furnishing}</dd></div>
            <div><dt className="text-xs text-muted">Host</dt><dd className="mt-1 font-semibold text-ink">{listing.hostLabel}</dd></div>
          </dl>
          <p className="mt-6 rounded-xl bg-[#fff9e9] p-4 text-xs leading-6 text-[#6d6149]">No inquiry, booking or payment is available for sample listings. Real owner accounts and verified properties will be introduced in a later stage.</p>
          <Link href="/pilot/feedback" className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-full bg-forest text-sm font-bold text-white transition hover:bg-forest-deep">Share feedback ↗</Link>
        </aside>
      </div>
    </article>
  );
}
