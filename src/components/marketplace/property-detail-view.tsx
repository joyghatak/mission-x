"use client";

import Link from "next/link";
import type {
  ContactInquiryPayload,
  InquiryEligibilityState,
  PublicPropertyDetail,
} from "@/types/marketplace";
import {
  formatInr,
  getAvailabilityLabel,
  getCategoryLabel,
  getFurnishingLabel,
  getGenderLabel,
  getRentalBasisLabel,
  RESIDENTIAL_MESS_NOTICE,
} from "@/lib/format";
import { CheckIcon, MapPinIcon } from "@/components/ui/icons";
import { Badge, NoticeBanner } from "@/components/ui/primitives";
import { ImageGallery } from "./image-gallery";
import { InquiryPanel } from "./inquiry-panel";

interface PropertyDetailViewProps {
  property: PublicPropertyDetail;
  eligibility: InquiryEligibilityState;
  onContactInquiry?: (
    payload: ContactInquiryPayload
  ) => Promise<{ ok: boolean; message?: string }> | void;
}

export function PropertyDetailView({
  property,
  eligibility,
  onContactInquiry,
}: PropertyDetailViewProps) {
  return (
    <div className="container-page py-8 space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs text-ink-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-brand">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/search" className="hover:text-brand">
              Search
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-ink font-medium">{property.name}</li>
        </ol>
      </nav>

      {property.isPreviewData ? (
        <NoticeBanner tone="info" title="UI Preview Listing">
          This page displays isolated placeholder preview data and is not a
          verified live property record.
        </NoticeBanner>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1fr_360px] items-start">
        <div className="space-y-8">
          <header className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                tone={
                  property.category === "residential_mess" ? "warning" : "brand"
                }
              >
                {getCategoryLabel(property.category)}
              </Badge>
              <Badge tone="neutral">
                {getGenderLabel(property.genderPreference)}
              </Badge>
              <Badge
                tone={
                  property.availabilityStatus === "available"
                    ? "success"
                    : property.availabilityStatus === "limited"
                    ? "warning"
                    : "neutral"
                }
              >
                {getAvailabilityLabel(
                  property.availabilityStatus,
                  property.availableUnitsCount
                )}
              </Badge>
            </div>

            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {property.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <MapPinIcon className="h-4 w-4 text-ink-muted" />
                {property.areaLabel}, {property.cityLabel} (Approximate area)
              </span>
              {property.nearestInstitution ? (
                <span>
                  Near {property.nearestInstitution}
                  {property.distanceLabel ? ` · ${property.distanceLabel}` : ""}
                </span>
              ) : null}
            </div>
          </header>

          <ImageGallery photos={property.photos} propertyName={property.name} />

          {property.category === "residential_mess" ? (
            <NoticeBanner
              tone="warning"
              title="Basic Residential Mess Accommodation"
            >
              {RESIDENTIAL_MESS_NOTICE}
            </NoticeBanner>
          ) : null}

          <section className="space-y-3 rounded-xl border border-border bg-surface p-6">
            <h2 className="font-display text-lg font-semibold text-ink">
              Overview
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {property.description}
            </p>
            {property.listedUpdatedLabel ? (
              <p className="text-xs text-ink-muted">
                Listing details {property.listedUpdatedLabel}
              </p>
            ) : null}
          </section>

          <section className="space-y-4 rounded-xl border border-border bg-surface p-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                Available Rooms &amp; Units
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Rent is shown per stated rental basis. Confirm current
                availability via contact inquiry.
              </p>
            </div>

            <div className="divide-y divide-border rounded-lg border border-border">
              {property.units.map((unit) => (
                <div
                  key={unit.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-ink">
                        {unit.label}
                      </h3>
                      <Badge
                        tone={
                          unit.availabilityStatus === "available"
                            ? "success"
                            : unit.availabilityStatus === "limited"
                            ? "warning"
                            : "neutral"
                        }
                      >
                        {getAvailabilityLabel(
                          unit.availabilityStatus,
                          unit.availableCount
                        )}
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-secondary">
                      {unit.occupancyType}
                      {unit.furnishing
                        ? ` · ${getFurnishingLabel(unit.furnishing)}`
                        : ""}
                      {unit.securityDepositInr
                        ? ` · Security deposit ${formatInr(unit.securityDepositInr)}`
                        : ""}
                    </p>
                    {unit.notes ? (
                      <p className="text-xs text-ink-muted">{unit.notes}</p>
                    ) : null}
                  </div>
                  <div className="sm:text-right">
                    <p className="text-base font-semibold text-ink">
                      {formatInr(unit.rentAmountInr)}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {getRentalBasisLabel(unit.rentalBasis)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-border bg-surface p-6">
              <h2 className="font-display text-lg font-semibold text-ink">
                Facilities &amp; Amenities
              </h2>
              {property.amenities.length > 0 ? (
                <ul className="grid grid-cols-1 gap-2 text-sm text-ink-secondary">
                  {property.amenities.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckIcon className="h-4 w-4 shrink-0 text-brand" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-muted">
                  No additional amenities listed for this property.
                </p>
              )}
            </div>

            <div className="space-y-3 rounded-xl border border-border bg-surface p-6">
              <h2 className="font-display text-lg font-semibold text-ink">
                Additional Charges
              </h2>
              {property.charges.length > 0 ? (
                <ul className="divide-y divide-border text-sm">
                  {property.charges.map((charge) => (
                    <li
                      key={charge.id}
                      className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div>
                        <p className="font-medium text-ink">{charge.label}</p>
                        {charge.note ? (
                          <p className="text-xs text-ink-muted">{charge.note}</p>
                        ) : null}
                      </div>
                      <span className="shrink-0 text-xs font-medium text-ink-secondary">
                        {charge.frequency === "included"
                          ? "Included"
                          : charge.frequency === "as_per_usage"
                          ? "As per usage"
                          : charge.amountInr
                          ? `${formatInr(charge.amountInr)} (${
                              charge.frequency === "one_time"
                                ? "one-time"
                                : "monthly"
                            })`
                          : "Confirm with owner"}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-muted">
                  No separate charges listed.
                </p>
              )}
            </div>
          </section>

          {property.mealPlan ? (
            <section className="space-y-2 rounded-xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Meal Information
                </h2>
                <Badge tone={property.mealPlan.includedInRent ? "success" : "neutral"}>
                  {property.mealPlan.includedInRent
                    ? "Included in rent"
                    : property.mealPlan.monthlyChargeInr
                    ? `Optional · ${formatInr(property.mealPlan.monthlyChargeInr)} / month`
                    : "Not included"}
                </Badge>
              </div>
              <p className="text-sm text-ink-secondary">
                {property.mealPlan.summary}
              </p>
            </section>
          ) : null}

          {property.houseRules.length > 0 ? (
            <section className="space-y-3 rounded-xl border border-border bg-surface p-6">
              <h2 className="font-display text-lg font-semibold text-ink">
                House Guidelines
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-ink-secondary">
                {property.houseRules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <div className="lg:sticky lg:top-22">
          <InquiryPanel
            propertyId={property.id}
            propertyName={property.name}
            startingRentInr={property.startingRentInr}
            units={property.units}
            eligibility={eligibility}
            onContactInquiry={onContactInquiry}
          />
        </div>
      </div>
    </div>
  );
}
