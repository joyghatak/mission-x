import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicStays } from "@/lib/marketplace/public-stays";
import { InquiryForm } from "@/components/marketplace/inquiry-form";

export const metadata: Metadata = { title: "Accommodation details" };

const money = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

function basisLabel(basis: string) {
  if (basis === "per_room") return "per room / month";
  if (basis === "entire_property") return "entire property / month";
  return "per bed / month";
}

const inquiryMessages: Record<string, string> = {
  "phone-required": "Verify your phone number before contacting an owner.",
  "student-verification": "Submit your student verification request. You can send an enquiry after it is approved.",
  "rate-limit": "You have reached today's enquiry limit. Please try again tomorrow.",
  unavailable: "This option is no longer accepting enquiries.",
  failed: "Your enquiry could not be sent. Please try again.",
};

async function PropertyContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const inquiryError = typeof query.inquiry_error === "string" ? inquiryMessages[query.inquiry_error] : undefined;
  const { stays, error } = await getPublicStays({ propertyId: id, limit: 1 });

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-20 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-forest">We couldn’t load this stay</h1>
        <p className="mt-3 text-sm text-muted">Please try again shortly.</p>
        <Link href="/search" className="mt-6 inline-flex text-sm font-bold text-moss">Back to stays ↗</Link>
      </div>
    );
  }

  const stay = stays[0];
  if (!stay) notFound();

  const mainPhoto = stay.photos[0];
  const extraPhotos = stay.photos.slice(1, 4);

  return (
    <article className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
      <Link href="/search" className="text-xs font-bold text-moss hover:text-forest">← All stays</Link>
      {inquiryError ? <p role="alert" className="mt-6 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">{inquiryError}</p> : null}

      <div className="mt-7 grid gap-3 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] bg-sand">
          {mainPhoto ? (
            <Image src={mainPhoto.url} alt={mainPhoto.caption || stay.title} fill unoptimized priority sizes="(max-width: 1024px) 100vw, 65vw" className="object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[#e7ede3] text-sm font-semibold text-muted">Photos are not available for this stay yet.</div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          {extraPhotos.length > 0 ? extraPhotos.slice(0, 2).map((photo) => (
            <div key={photo.id} className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-sand lg:aspect-auto lg:min-h-[150px]">
              <Image src={photo.url} alt={photo.caption || stay.title} fill unoptimized sizes="(max-width: 1024px) 50vw, 30vw" className="object-cover" />
            </div>
          )) : (
            <div className="hidden rounded-[22px] bg-[#edf1e9] p-6 text-sm leading-6 text-muted lg:flex lg:items-end">Only approved property photographs are shown on public listings.</div>
          )}
        </div>
      </div>

      <div className="mt-9 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-moss">{stay.propertyType.replace("_", " ")}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest sm:text-4xl">{stay.title}</h1>
          <p className="mt-3 text-sm font-medium text-muted">{stay.locality}, {stay.city}, {stay.state}</p>
          {stay.publicLandmark ? <p className="mt-2 text-sm text-muted">Near {stay.publicLandmark}</p> : null}
          {stay.description ? <p className="mt-7 max-w-3xl whitespace-pre-line text-sm leading-8 text-muted">{stay.description}</p> : null}

          <div className="mt-10 border-t border-line pt-8">
            <h2 className="text-xl font-bold tracking-tight text-forest">Available accommodation</h2>
            <div className="mt-5 grid gap-3">
              {stay.units.map((unit) => (
                <div key={unit.id} className="rounded-2xl border border-line bg-paper p-5">
                  <div className="sm:flex sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-bold text-ink">{unit.label}</h3>
                      {unit.description ? <p className="mt-1 text-sm leading-6 text-muted">{unit.description}</p> : null}
                      <p className="mt-2 text-xs text-muted">{unit.expected_occupants} occupant{unit.expected_occupants === 1 ? "" : "s"} · {unit.has_ac ? "AC" : "Non-AC"}</p>
                    </div>
                    <div className="mt-4 sm:mt-0 sm:text-right">
                      <p className="text-xl font-extrabold text-forest">₹{money.format(Number(unit.base_rent_inr))}</p>
                      <p className="text-[11px] text-muted">{basisLabel(unit.rental_basis)}</p>
                      <p className="mt-1 text-xs font-semibold text-moss">{unit.available_inventory > 0 ? unit.available_inventory + " available" : "Currently full"}</p>
                    </div>
                  </div>
                  {unit.available_inventory > 0 ? <InquiryForm propertyId={stay.id} listingUnitId={unit.id} /> : null}
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-[24px] border border-line bg-paper p-6 shadow-[0_8px_30px_rgba(23,59,50,0.045)]">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Starting rent</p>
          <p className="mt-2 text-3xl font-extrabold tracking-[-0.05em] text-forest">₹{money.format(Number(stay.units[0]?.base_rent_inr ?? 0))}</p>
          <p className="mt-1 text-xs text-muted">{basisLabel(stay.units[0]?.rental_basis ?? "per_bed")}</p>
          <div className="my-6 border-t border-line" />
          <p className="text-sm leading-7 text-muted">Review the rental basis, availability and listed terms for each option before making a decision.</p>
          <p className="mt-5 rounded-xl bg-[#edf2e7] p-4 text-xs leading-6 text-forest">Exact street addresses and private owner contact details are not shown on public listing pages.</p>
          <Link href="/search" className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-full bg-forest text-sm font-bold text-white transition hover:bg-forest-deep">Explore other stays ↗</Link>
        </aside>
      </div>
    </article>
  );
}

export default function PropertyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-5 py-16 text-sm text-muted sm:px-8">Loading stay details…</div>}>
      <PropertyContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
