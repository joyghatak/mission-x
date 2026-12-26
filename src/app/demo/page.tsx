import type { Metadata } from "next";
import { InquiryPanel } from "@/components/marketplace/inquiry-panel";
import { OwnerDashboardView } from "@/components/owner/owner-dashboard-view";
import {
  EmptyState,
  ErrorState,
  NoticeBanner,
  PropertyCardSkeleton,
} from "@/components/ui/primitives";
import {
  PREVIEW_OWNER_INQUIRIES,
  PREVIEW_OWNER_LISTINGS,
  PREVIEW_PROPERTY_DETAILS,
} from "@/data/preview-data";

export const metadata: Metadata = {
  title: "UI States & Owner Workspace Preview",
};

export default function DemoPage() {
  const sample = PREVIEW_PROPERTY_DETAILS[0];

  return (
    <div className="container-page py-10 space-y-12">
      <header className="space-y-2">
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Mission X — UI State &amp; Owner Workspace Preview
        </h1>
        <p className="text-sm text-ink-secondary">
          Isolated visual review page for loading, empty, error, inquiry
          eligibility, and authorized owner presentation states.
        </p>
        <NoticeBanner tone="info" title="Presentation prototype only">
          No database operations are executed on this page. All records shown
          are temporary UI preview data.
        </NoticeBanner>
      </header>

      <section id="owner-workspace" className="space-y-4">
        <OwnerDashboardView
          isAuthorizedOwner
          isPreview
          listings={PREVIEW_OWNER_LISTINGS}
          inquiries={PREVIEW_OWNER_INQUIRIES}
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink">
          Inquiry Eligibility States
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          <InquiryPanel
            propertyId={sample.id}
            propertyName={sample.name}
            startingRentInr={sample.startingRentInr}
            units={sample.units}
            eligibility={{ status: "unauthenticated" }}
          />
          <InquiryPanel
            propertyId={sample.id}
            propertyName={sample.name}
            startingRentInr={sample.startingRentInr}
            units={sample.units}
            eligibility={{ status: "phone_unconfirmed" }}
          />
          <InquiryPanel
            propertyId={sample.id}
            propertyName={sample.name}
            startingRentInr={sample.startingRentInr}
            units={sample.units}
            eligibility={{ status: "daily_limit_reached", dailyLimit: 5 }}
          />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink">
          Loading, Empty &amp; Error States
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          <PropertyCardSkeleton />
          <EmptyState
            title="No listings available yet"
            description="Empty-state presentation when a location or filter returns zero rows from the backend."
          />
          <ErrorState description="Error-state presentation when a public discovery query fails." />
        </div>
      </section>
    </div>
  );
}
