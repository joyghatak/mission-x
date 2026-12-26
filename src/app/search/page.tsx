import type { Metadata } from "next";
import { Suspense } from "react";
import type { AccommodationCategory, SearchFilterState } from "@/types/marketplace";
import { SearchExperience } from "@/components/marketplace/search-experience";

export const metadata: Metadata = {
  title: "Search Accommodation",
  description:
    "Filter PG accommodation, flats, and residential mess stays across Kolkata.",
};

function parseCategory(value?: string): AccommodationCategory | "all" {
  if (value === "pg" || value === "flat" || value === "residential_mess") {
    return value;
  }
  return "all";
}

async function SearchPageContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;

  const initialFilters: SearchFilterState = {
    query: params.q ?? "",
    category: parseCategory(params.category),
    gender: "all",
    onlyAvailable: false,
    sortBy: "recommended",
  };

  return (
    <SearchExperience
      properties={[]}
      initialFilters={initialFilters}
      hasMore={false}
    />
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16">
          Loading accommodation listings...
        </div>
      }
    >
      <SearchPageContent searchParams={searchParams} />
    </Suspense>
  );
}