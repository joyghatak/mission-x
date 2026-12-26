"use client";

import Link from "next/link";
import type { PublicPropertySummary } from "@/types/marketplace";
import {
  formatInr,
  getAvailabilityLabel,
  getCategoryShortLabel,
  getGenderLabel,
  getRentalBasisLabel,
} from "@/lib/format";
import { MapPinIcon } from "@/components/ui/icons";
import { Badge } from "@/components/ui/primitives";

interface PropertyCardProps {
  property: PublicPropertySummary;
  onPropertySelect?: (propertyId: string) => void;
}

export function PropertyCard({
  property,
  onPropertySelect,
}: PropertyCardProps) {
  const availabilityTone =
    property.availabilityStatus === "available"
      ? "success"
      : property.availabilityStatus === "limited"
      ? "warning"
      : "neutral";

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card transition-all hover:border-border-strong hover:shadow-card-hover">
      <Link
        href={`/properties/${property.id}`}
        onClick={() => onPropertySelect?.(property.id)}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-surface-subtle"
      >
        <img
          src={property.coverPhoto.url}
          alt={property.coverPhoto.alt}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge tone={property.category === "residential_mess" ? "warning" : "brand"}>
            {getCategoryShortLabel(property.category)}
          </Badge>
          {property.isPreviewData ? (
            <Badge tone="neutral">UI Preview</Badge>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-ink-secondary">
              {getGenderLabel(property.genderPreference)}
            </span>
            <Badge tone={availabilityTone}>
              {getAvailabilityLabel(
                property.availabilityStatus,
                property.availableUnitsCount
              )}
            </Badge>
          </div>

          <h3 className="mt-2 font-display text-base font-semibold leading-snug text-ink">
            <Link
              href={`/properties/${property.id}`}
              onClick={() => onPropertySelect?.(property.id)}
              className="hover:text-brand transition-colors"
            >
              {property.name}
            </Link>
          </h3>

          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-secondary">
            <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
            <span className="truncate">
              {property.areaLabel}, {property.cityLabel}
            </span>
          </p>

          {property.nearestInstitution ? (
            <p className="mt-1 text-xs text-ink-muted">
              Near {property.nearestInstitution}
              {property.distanceLabel ? ` · ${property.distanceLabel}` : ""}
            </p>
          ) : null}

          {property.category === "residential_mess" ? (
            <p className="mt-2.5 rounded-md bg-warning-soft/80 px-2.5 py-1.5 text-[11px] leading-snug text-warning">
              Basic accommodation · Food &amp; utilities not automatically included
            </p>
          ) : property.highlightAmenities.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {property.highlightAmenities.slice(0, 3).map((amenity) => (
                <span
                  key={amenity}
                  className="rounded bg-surface-subtle px-2 py-0.5 text-xs text-ink-secondary"
                >
                  {amenity}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-border pt-3.5">
          <div>
            <span className="text-lg font-semibold tracking-tight text-ink">
              {formatInr(property.startingRentInr)}
            </span>
            <span className="ml-1 text-xs text-ink-muted">
              {getRentalBasisLabel(property.rentalBasis)}
            </span>
          </div>
          <Link
            href={`/properties/${property.id}`}
            onClick={() => onPropertySelect?.(property.id)}
            className="text-xs font-semibold text-brand hover:underline"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
