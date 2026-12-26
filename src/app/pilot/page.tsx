import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { PilotListingCard } from "@/components/pilot/pilot-listing-card";
import { pilotListings } from "@/data/pilot-listings";

export const metadata: Metadata = {
  title: "Friends pilot catalogue",
  description: "Illustrative sample accommodation catalogue for Mission X usability testing.",
};

const categories = ["all", "pg", "flat", "residential_mess"] as const;
type Category = (typeof categories)[number];

function parseCategory(value?: string): Category {
  return categories.includes(value as Category) ? (value as Category) : "all";
}

async function PilotCatalogue({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().toLocaleLowerCase("en-IN") : "";
  const category = parseCategory(params.category);
  const listings = pilotListings.filter((listing) => {
    const categoryMatch = category === "all" || listing.category === category;
    const textMatch = !query || [
      listing.title, listing.locality, listing.category, listing.roomLabel,
    ].join(" ").toLocaleLowerCase("en-IN").includes(query);
    return categoryMatch && textMatch;
  });

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <Link href="/" className="text-xs font-bold text-moss hover:text-forest">← Back to Mission X</Link>
      <div className="mt-8 rounded-[28px] border border-[#ead9ad] bg-[#fff9e9] p-5 sm:p-7">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#866a2c]">Friends-first pilot · sample catalogue</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest sm:text-4xl">Explore the Mission X prototype.</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-[#6d6149]">
          Every property, host, price, availability figure and facility on this page is fictional test content. These are not real homes, verified owners or live offers. Do not visit, contact or pay anyone based on this sample catalogue.
        </p>
      </div>
      <div className="mt-9 flex flex-col justify-between gap-4 border-b border-line pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Nine sample accommodation concepts</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.045em] text-forest">Browse by stay type or neighbourhood.</h2>
        </div>
        <p className="text-sm font-semibold text-muted">{listings.length} sample {listings.length === 1 ? "listing" : "listings"}</p>
      </div>
      <form action="/pilot" method="get" className="mt-7 grid gap-3 rounded-2xl border border-line bg-paper p-3 shadow-sm sm:grid-cols-[1fr_220px_auto]">
        <label className="flex min-h-12 flex-col justify-center px-3">
          <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">Search neighbourhood or name</span>
          <input name="q" type="search" defaultValue={params.q || ""} placeholder="Try New Town or Kestopur" className="mt-1 w-full bg-transparent text-sm font-semibold text-ink outline-none placeholder:font-normal placeholder:text-[#9aa49d]" />
        </label>
        <label className="flex min-h-12 flex-col justify-center border-t border-line px-3 pt-2 sm:border-l sm:border-t-0 sm:pt-0">
          <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">Accommodation type</span>
          <select name="category" defaultValue={category} className="mt-1 w-full bg-transparent text-sm font-semibold text-ink outline-none">
            <option value="all">All sample types</option>
            <option value="pg">PG accommodation</option>
            <option value="flat">Student flats</option>
            <option value="residential_mess">Residential mess</option>
          </select>
        </label>
        <button type="submit" className="min-h-12 rounded-xl bg-forest px-7 text-sm font-extrabold text-white transition hover:bg-forest-deep">Filter samples ↗</button>
      </form>
      {listings.length === 0 ? (
        <div className="mt-9 rounded-[24px] border border-dashed border-[#cdd8ca] bg-paper px-6 py-14 text-center">
          <h2 className="text-lg font-bold text-forest">No sample matches</h2>
          <p className="mt-2 text-sm text-muted">Try a different neighbourhood or clear the filters.</p>
          <Link href="/pilot" className="mt-5 inline-flex text-sm font-extrabold text-moss">Clear filters ↗</Link>
        </div>
      ) : (
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => <PilotListingCard key={listing.slug} listing={listing} />)}
        </div>
      )}
      <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-[24px] bg-forest p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-citrus">Help shape the pilot</p>
          <h2 className="mt-2 text-xl font-bold">Tell us what feels useful or confusing.</h2>
          <p className="mt-2 text-sm text-white/70">Feedback is stored with your signed-in account.</p>
        </div>
        <Link href="/pilot/feedback" className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-citrus px-5 text-sm font-extrabold text-forest transition hover:bg-white">Share feedback ↗</Link>
      </div>
    </section>
  );
}

export default function PilotPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-5 py-16 text-sm text-muted sm:px-8">Loading sample catalogue…</div>}>
      <PilotCatalogue searchParams={searchParams} />
    </Suspense>
  );
}
