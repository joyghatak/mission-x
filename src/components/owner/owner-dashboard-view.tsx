"use client";

import type {
  OwnerInquiryItem,
  OwnerListingSummary,
} from "@/types/marketplace";
import {
  formatInr,
  getCategoryShortLabel,
  getRentalBasisLabel,
} from "@/lib/format";
import {
  Badge,
  Button,
  EmptyState,
  NoticeBanner,
} from "@/components/ui/primitives";

interface OwnerDashboardViewProps {
  isAuthorizedOwner: boolean;
  listings: OwnerListingSummary[];
  inquiries: OwnerInquiryItem[];
  isPreview?: boolean;
  onCreateListing?: () => void;
  onSelectListing?: (listingId: string) => void;
}

export function OwnerDashboardView({
  isAuthorizedOwner,
  listings,
  inquiries,
  isPreview = false,
  onCreateListing,
  onSelectListing,
}: OwnerDashboardViewProps) {
  if (!isAuthorizedOwner) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 shadow-card space-y-4">
        <NoticeBanner tone="warning" title="Owner authorization required">
          The owner dashboard is accessible only to accounts approved for the
          Owner role by the backend workflow.
        </NoticeBanner>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-semibold text-ink">
              Owner Listing Workspace
            </h2>
            {isPreview ? <Badge tone="neutral">UI Prototype</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-ink-secondary">
            Presentation layout for managing listings, room availability, and
            student inquiries.
          </p>
        </div>
        <Button size="sm" onClick={onCreateListing}>
          Add New Listing
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] items-start">
        <section className="rounded-xl border border-border bg-surface p-5 shadow-card space-y-4">
          <h3 className="text-sm font-semibold text-ink">Your Properties</h3>

          {listings.length === 0 ? (
            <EmptyState
              title="No properties created"
              description="Once connected to the owner backend workflow, published and draft listings will appear here."
              action={
                <Button size="sm" onClick={onCreateListing}>
                  Create first listing
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-border rounded-lg border border-border">
              {listings.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-ink">
                        {item.name}
                      </span>
                      <Badge tone="neutral">
                        {getCategoryShortLabel(item.category)}
                      </Badge>
                      <Badge
                        tone={
                          item.publishStatus === "active"
                            ? "success"
                            : "warning"
                        }
                      >
                        {item.publishStatus}
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-secondary">
                      {item.areaLabel} · {item.availableUnits} /{" "}
                      {item.totalUnits} units open ·{" "}
                      {formatInr(item.startingRentInr)}{" "}
                      {getRentalBasisLabel(item.rentalBasis)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-ink-muted">
                      {item.inquiryCount} inquiries
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onSelectListing?.(item.id)}
                    >
                      Manage
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-border bg-surface p-5 shadow-card space-y-4">
          <h3 className="text-sm font-semibold text-ink">Incoming Inquiries</h3>
          {inquiries.length === 0 ? (
            <EmptyState
              title="No student inquiries"
              description="Verified student inquiries for your active listings will appear here."
            />
          ) : (
            <div className="divide-y divide-border rounded-lg border border-border">
              {inquiries.map((inq) => (
                <div key={inq.id} className="space-y-1 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ink">
                      {inq.studentFirstName}
                      {inq.institutionLabel ? ` · ${inq.institutionLabel}` : ""}
                    </p>
                    <Badge tone={inq.status === "new" ? "brand" : "neutral"}>
                      {inq.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-ink-secondary">
                    {inq.propertyName}
                    {inq.unitLabel ? ` — ${inq.unitLabel}` : ""}
                  </p>
                  <p className="text-xs text-ink-muted">
                    Move-in: {inq.moveInMonth} · {inq.receivedAtLabel}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
