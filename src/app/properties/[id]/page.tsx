import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui/primitives";

async function PropertyDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await params;

  return (
    <div className="container-page py-16">
      <EmptyState
        title="Property details are being connected"
        description="Mission X is preparing live property information. No demonstration listings or fabricated property details are displayed."
        action={
          <Link
            href="/search"
            className="inline-flex h-9 items-center rounded-lg bg-brand px-4 text-sm font-medium text-white hover:bg-brand-hover"
          >
            Back to search
          </Link>
        }
      />
    </div>
  );
}

export default function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16">
          Loading property details...
        </div>
      }
    >
      <PropertyDetailContent params={params} />
    </Suspense>
  );
}