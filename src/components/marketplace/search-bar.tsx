"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AccommodationCategory } from "@/types/marketplace";
import { MapPinIcon, SearchIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/primitives";

interface SearchBarProps {
  initialQuery?: string;
  initialCategory?: AccommodationCategory | "all";
  variant?: "hero" | "compact";
  showQuickHubs?: boolean;
  onSearch?: (params: {
    query: string;
    category: AccommodationCategory | "all";
  }) => void;
}

const QUICK_HUBS = [
  "UEM Kolkata",
  "New Town",
  "Salt Lake Sector V",
  "Rajarhat",
];

export function SearchBar({
  initialQuery = "",
  initialCategory = "all",
  variant = "hero",
  showQuickHubs = false,
  onSearch,
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<AccommodationCategory | "all">(
    initialCategory
  );

  function executeSearch(
    nextQuery: string,
    nextCategory: AccommodationCategory | "all"
  ) {
    if (onSearch) {
      onSearch({ query: nextQuery.trim(), category: nextCategory });
      return;
    }
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextCategory !== "all") params.set("category", nextCategory);
    const qs = params.toString();
    router.push(qs ? `/search?${qs}` : "/search");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    executeSearch(query, category);
  }

  return (
    <div className="space-y-3">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Search student accommodation"
        className={`grid gap-2 rounded-xl border border-border-strong bg-surface p-2 shadow-card ${
          variant === "hero"
            ? "sm:grid-cols-[1fr_200px_auto]"
            : "sm:grid-cols-[1fr_180px_auto]"
        }`}
      >
        <div className="relative flex items-center">
          <MapPinIcon className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted" />
          <label htmlFor="mx-location-search" className="sr-only">
            Location or college
          </label>
          <input
            id="mx-location-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search near UEM Kolkata, New Town, Salt Lake..."
            className="h-11 w-full rounded-lg bg-transparent pl-10 pr-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </div>

        <div className="border-t border-border pt-2 sm:border-l sm:border-t-0 sm:pl-2 sm:pt-0">
          <label htmlFor="mx-category-select" className="sr-only">
            Accommodation category
          </label>
          <select
            id="mx-category-select"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as AccommodationCategory | "all")
            }
            className="h-11 w-full rounded-lg bg-transparent px-2.5 text-sm font-medium text-ink focus:outline-none"
          >
            <option value="all">All categories</option>
            <option value="pg">PG Accommodation</option>
            <option value="flat">Flats</option>
            <option value="residential_mess">Residential Mess</option>
          </select>
        </div>

        <Button type="submit" size="lg" className="w-full sm:w-auto px-5">
          <SearchIcon className="h-4 w-4" />
          <span>Search</span>
        </Button>
      </form>

      {showQuickHubs ? (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-ink-muted font-medium">Popular areas:</span>
          {QUICK_HUBS.map((hub) => (
            <button
              key={hub}
              type="button"
              onClick={() => {
                setQuery(hub);
                executeSearch(hub, category);
              }}
              className="rounded-md border border-border bg-surface px-2.5 py-1 text-ink-secondary hover:border-brand-border hover:bg-brand-soft hover:text-brand transition-colors cursor-pointer"
            >
              {hub}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
