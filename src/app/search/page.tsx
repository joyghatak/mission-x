import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { PropertyCard } from "@/components/marketplace/property-card";
import { getPublicStays } from "@/lib/marketplace/public-stays";

export const metadata: Metadata = {
  title: "Find accommodation",
  description: "Search published PG accommodation, student flats and residential mess stays in Kolkata.",
};

const categories = ["all", "pg", "flat", "residential_mess"] as const;
type Category = (typeof categories)[number];

function parseCategory(value?: string): Category {
  return categories.includes(value as Category) ? (value as Category) : "all";
}

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const category = parseCategory(params.category);
  const { stays, error } = await getPublicStays({
    query,
    category,
    limit: 60,
  });

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <Link href="/" className="text-xs font-bold text-moss hover:text-forest">← Back to home</Link>
      <div className="mt-6 rounded-2xl border border-[#ead9ad] bg-[#fff9e9] px-5 py-4 sm:flex sm:items-center sm:justify-between sm:gap-5">
        <p className="text-sm leading-6 text-[#6d6149]">Testing Mission X with friends? Explore our clearly labelled illustrative sample catalogue. Sample properties cannot be booked.</p>
        <Link href="/pilot" className="mt-3 inline-flex shrink-0 text-sm font-bold text-forest hover:text-moss sm:mt-0">Open pilot catalogue ↗</Link>
      </div>
      <div className="mt-8 flex flex-col justify-between gap-5 border-b border-line pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Explore Kolkata</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest sm:text-4xl">Find a stay that fits.</h1>
          <p className="mt-3 text-sm text-muted">Search published accommodation by area, landmark or stay type.</p>
        </div>
        <p className="text-sm font-semibold text-muted">{error ? "Listings unavailable" : `${stays.length} ${stays.length === 1 ? "stay" : "stays"} found`}</p>
      </div>

      <form action="/search" method="get" className="mt-7 grid gap-3 rounded-2xl border border-line bg-paper p-3 shadow-sm sm:grid-cols-[1fr_220px_auto]">
        <label className="flex min-h-12 flex-col justify-center px-3">
          <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">Area or landmark</span>
          <input name="q" type="search" defaultValue={query} placeholder="Search locality or landmark" className="mt-1 w-full bg-transparent text-sm font-semibold text-ink outline-none placeholder:font-normal placeholder:text-[#9aa49d]" />
        </label>
        <label className="flex min-h-12 flex-col justify-center border-t border-line px-3 pt-2 sm:border-l sm:border-t-0 sm:pt-0">
          <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">Stay type</span>
          <select name="category" defaultValue={category} className="mt-1 w-full bg-transparent text-sm font-semibold text-ink outline-none">
            <option value="all">All accommodation</option>
            <option value="pg">PG accommodation</option>
            <option value="flat">Student flats</option>
            <option value="residential_mess">Residential mess</option>
          </select>
        </label>
        <button type="submit" className="min-h-12 rounded-xl bg-forest px-7 text-sm font-extrabold text-white transition hover:bg-forest-deep">Apply filters ↗</button>
      </form>

      <div className="mt-9">
        {error ? (
          <div className="rounded-[24px] border border-[#ead5ce] bg-[#fff8f5] p-8 text-center">
            <h2 className="text-lg font-bold text-ink">We couldn’t load stays right now</h2>
            <p className="mt-2 text-sm text-muted">Please refresh the page or try again shortly.</p>
          </div>
        ) : stays.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[#cdd8ca] bg-paper px-6 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf2e7] text-xl text-forest" aria-hidden="true">⌂</span>
            <h2 className="mt-4 text-lg font-bold text-forest">No stays found for this search</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted">Try another area or choose a different accommodation type. Published stays will appear here when available.</p>
            <Link href="/search" className="mt-5 inline-flex text-sm font-extrabold text-moss hover:text-forest">Clear filters ↗</Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {stays.map((stay) => <PropertyCard key={stay.id} stay={stay} />)}
          </div>
        )}
      </div>
    </section>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-5 py-16 text-sm text-muted sm:px-8">Loading accommodation…</div>}>
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}
