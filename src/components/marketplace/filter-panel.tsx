"use client";

import type {
  AccommodationCategory,
  GenderPreference,
  SearchFilterState,
  SortOption,
} from "@/types/marketplace";
import { Button, SelectField } from "@/components/ui/primitives";

interface FilterPanelProps {
  filters: SearchFilterState;
  resultCount: number;
  onFilterChange: (next: SearchFilterState) => void;
  onReset: () => void;
}

const CATEGORIES: Array<{ value: AccommodationCategory | "all"; label: string }> =
  [
    { value: "all", label: "All stays" },
    { value: "pg", label: "PG Accommodation" },
    { value: "flat", label: "Flats" },
    { value: "residential_mess", label: "Residential Mess" },
  ];

const BUDGET_PRESETS = [
  { label: "Under ₹6,000", max: 6000 },
  { label: "Under ₹10,000", max: 10000 },
  { label: "Under ₹15,000", max: 15000 },
];

export function FilterPanel({
  filters,
  resultCount,
  onFilterChange,
  onReset,
}: FilterPanelProps) {
  function patch(partial: Partial<SearchFilterState>) {
    onFilterChange({ ...filters, ...partial });
  }

  return (
    <aside
      aria-label="Filter accommodation listings"
      className="space-y-6 rounded-xl border border-border bg-surface p-5 shadow-card"
    >
      <div className="flex items-center justify-between border-b border-border pb-3.5">
        <div>
          <h2 className="text-sm font-semibold text-ink">Filters</h2>
          <p className="text-xs text-ink-muted">
            {resultCount} {resultCount === 1 ? "listing" : "listings"} shown
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-brand hover:underline cursor-pointer"
        >
          Reset all
        </button>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Category
        </legend>
        <div className="space-y-1.5">
          {CATEGORIES.map((item) => {
            const active = filters.category === item.value;
            return (
              <label
                key={item.value}
                className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors ${
                  active
                    ? "border-brand-border bg-brand-soft font-medium text-brand"
                    : "border-border bg-surface text-ink-secondary hover:bg-surface-subtle"
                }`}
              >
                <span>{item.label}</span>
                <input
                  type="radio"
                  name="mx-filter-category"
                  value={item.value}
                  checked={active}
                  onChange={() => patch({ category: item.value })}
                  className="accent-brand"
                />
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-3">
        <span className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Monthly Rent (INR)
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="mx-min-rent" className="block text-xs text-ink-secondary mb-1">
              Min (₹)
            </label>
            <input
              id="mx-min-rent"
              type="number"
              min={0}
              step={500}
              placeholder="2,000"
              value={filters.minRentInr ?? ""}
              onChange={(e) =>
                patch({
                  minRentInr: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className="h-9 w-full rounded-lg border border-border-strong px-2.5 text-sm text-ink"
            />
          </div>
          <div>
            <label htmlFor="mx-max-rent" className="block text-xs text-ink-secondary mb-1">
              Max (₹)
            </label>
            <input
              id="mx-max-rent"
              type="number"
              min={0}
              step={500}
              placeholder="15,000"
              value={filters.maxRentInr ?? ""}
              onChange={(e) =>
                patch({
                  maxRentInr: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className="h-9 w-full rounded-lg border border-border-strong px-2.5 text-sm text-ink"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {BUDGET_PRESETS.map((preset) => (
            <button
              key={preset.max}
              type="button"
              onClick={() => patch({ maxRentInr: preset.max })}
              className={`rounded-md border px-2 py-1 text-xs transition-colors cursor-pointer ${
                filters.maxRentInr === preset.max
                  ? "border-brand-border bg-brand-soft text-brand font-medium"
                  : "border-border bg-surface-subtle text-ink-secondary hover:text-ink"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <SelectField
        id="mx-gender-filter"
        label="Occupancy preference"
        value={filters.gender}
        onChange={(e) =>
          patch({ gender: e.target.value as GenderPreference | "all" })
        }
      >
        <option value="all">Any preference</option>
        <option value="male">Boys / Men</option>
        <option value="female">Girls / Women</option>
        <option value="co_ed">Co-ed</option>
      </SelectField>

      <SelectField
        id="mx-sort-filter"
        label="Sort results"
        value={filters.sortBy}
        onChange={(e) => patch({ sortBy: e.target.value as SortOption })}
      >
        <option value="recommended">Recommended</option>
        <option value="rent_asc">Rent: Low to High</option>
        <option value="rent_desc">Rent: High to Low</option>
        <option value="newest">Recently Updated</option>
      </SelectField>

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 text-sm text-ink">
        <span>Show available spots only</span>
        <input
          type="checkbox"
          checked={filters.onlyAvailable}
          onChange={(e) => patch({ onlyAvailable: e.target.checked })}
          className="h-4 w-4 accent-brand"
        />
      </label>

      <Button variant="secondary" size="sm" fullWidth onClick={onReset}>
        Clear filters
      </Button>
    </aside>
  );
}
