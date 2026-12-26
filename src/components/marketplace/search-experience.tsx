"use client";

import { useMemo, useState } from "react";
import type {
  PublicPropertySummary,
  SearchFilterState,
} from "@/types/marketplace";
import { CloseIcon, SlidersIcon } from "@/components/ui/icons";
import {
  Button,
  EmptyState,
  ErrorState,
  NoticeBanner,
  PropertyCardSkeleton,
} from "@/components/ui/primitives";
import { FilterPanel } from "./filter-panel";
import { PropertyCard } from "./property-card";
import { SearchBar } from "./search-bar";

interface SearchExperienceProps {
  properties: PublicPropertySummary[];
  initialFilters: SearchFilterState;
  isLoading?: boolean;
  error?: string | null;
  hasMore?: boolean;
  onFilterChange?: (next: SearchFilterState) => void;
  onPropertySelect?: (propertyId: string) => void;
  onLoadMore?: () => void;
  onRetry?: () => void;
}

const DEFAULT_FILTERS: SearchFilterState = {
  query: "",
  category: "all",
  minRentInr: undefined,
  maxRentInr: undefined,
  gender: "all",
  onlyAvailable: false,
  sortBy: "recommended",
};

export function SearchExperience({
  properties,
  initialFilters,
  isLoading = false,
  error = null,
  hasMore = false,
  onFilterChange,
  onPropertySelect,
  onLoadMore,
  onRetry,
}: SearchExperienceProps) {
  const [filters, setFilters] = useState<SearchFilterState>(initialFilters);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  function updateFilters(next: SearchFilterState) {
    setFilters(next);
    onFilterChange?.(next);
  }

  function resetFilters() {
    updateFilters(DEFAULT_FILTERS);
  }

  const visibleProperties = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const filtered = properties.filter((item) => {
      if (filters.category !== "all" && item.category !== filters.category) {
        return false;
      }
      if (
        filters.gender !== "all" &&
        item.genderPreference !== filters.gender &&
        item.genderPreference !== "any"
      ) {
        return false;
      }
      if (
        filters.minRentInr !== undefined &&
        item.startingRentInr < filters.minRentInr
      ) {
        return false;
      }
      if (
        filters.maxRentInr !== undefined &&
        item.startingRentInr > filters.maxRentInr
      ) {
        return false;
      }
      if (
        filters.onlyAvailable &&
        item.availabilityStatus !== "available" &&
        item.availabilityStatus !== "limited"
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          item.name,
          item.areaLabel,
          item.cityLabel,
          item.nearestInstitution ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (filters.sortBy === "rent_asc") {
      return [...filtered].sort((a, b) => a.startingRentInr - b.startingRentInr);
    }
    if (filters.sortBy === "rent_desc") {
      return [...filtered].sort((a, b) => b.startingRentInr - a.startingRentInr);
    }
    return filtered;
  }, [properties, filters]);

  const hasPreviewItems = properties.some((p) => p.isPreviewData);

  return (
    <div className="container-page py-8 space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Student Accommodation in Kolkata
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Compare PG accommodation, flats, and basic residential mess listings
            near UEM Kolkata, New Town, and Salt Lake.
          </p>
        </div>

        <SearchBar
          variant="compact"
          initialQuery={filters.query}
          initialCategory={filters.category}
          onSearch={({ query, category }) =>
            updateFilters({ ...filters, query, category })
          }
        />

        {hasPreviewItems ? (
          <NoticeBanner tone="info" title="UI Preview Mode">
            Listings below are isolated UI preview placeholders. Connect your
            Supabase public discovery views to render live properties.
          </NoticeBanner>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3 lg:hidden">
        <p className="text-sm font-medium text-ink-secondary">
          {visibleProperties.length}{" "}
          {visibleProperties.length === 1 ? "stay" : "stays"} found
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setMobileFiltersOpen(true)}
        >
          <SlidersIcon className="h-4 w-4" />
          <span>Filters &amp; Sort</span>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr] items-start">
        <div className="hidden lg:block lg:sticky lg:top-22">
          <FilterPanel
            filters={filters}
            resultCount={visibleProperties.length}
            onFilterChange={updateFilters}
            onReset={resetFilters}
          />
        </div>

        <div className="space-y-6">
          {error ? (
            <ErrorState description={error} onRetry={onRetry} />
          ) : isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <PropertyCardSkeleton key={idx} />
              ))}
            </div>
          ) : visibleProperties.length === 0 ? (
            <EmptyState
              title="No matching accommodation found"
              description="Try widening your rent budget, clearing the category filter, or searching a broader Kolkata hub such as New Town or Salt Lake."
              action={
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Reset all filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {visibleProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onPropertySelect={onPropertySelect}
                  />
                ))}
              </div>

              {hasMore ? (
                <div className="flex justify-center pt-2">
                  <Button variant="secondary" onClick={onLoadMore}>
                    Load more listings
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>

      {mobileFiltersOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter accommodation"
          className="fixed inset-0 z-50 flex justify-end bg-ink/50 lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="h-full w-full max-w-sm overflow-y-auto bg-canvas p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">
                Refine results
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-md p-1.5 text-ink-secondary hover:bg-surface cursor-pointer"
              >
                <CloseIcon />
              </button>
            </div>
            <FilterPanel
              filters={filters}
              resultCount={visibleProperties.length}
              onFilterChange={updateFilters}
              onReset={resetFilters}
            />
            <div className="mt-4">
              <Button
                fullWidth
                onClick={() => setMobileFiltersOpen(false)}
              >
                Show {visibleProperties.length} results
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
