import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { withdrawInquiryAction } from "@/app/inquiries/actions";

export const metadata: Metadata = { title: "My enquiries" };

const statusLabels: Record<string, string> = {
  new: "Sent",
  seen: "Seen by owner",
  responded: "Owner responded",
  closed: "Closed",
  withdrawn: "Withdrawn",
};

async function InquiriesPageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in?next=%2Finquiries");

  const roles = await supabase.from("user_roles").select("role").eq("user_id", user.id);
  if (roles.error || !roles.data?.some((row) => row.role === "student")) redirect("/account");

  const params = await searchParams;
  const result = await supabase
    .from("contact_inquiries")
    .select("id, listing_unit_id, message, status, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  const unitIds = [...new Set((result.data ?? []).map((row) => row.listing_unit_id))];
  const unitResult = unitIds.length
    ? await supabase.from("listing_units").select("id, label, property_id").in("id", unitIds)
    : { data: [], error: null };
  const propertyIds = [...new Set((unitResult.data ?? []).map((row) => row.property_id))];
  const propertyResult = propertyIds.length
    ? await supabase.from("properties").select("id, title, locality, city").in("id", propertyIds)
    : { data: [], error: null };

  const units = new Map((unitResult.data ?? []).map((row) => [row.id, row]));
  const properties = new Map((propertyResult.data ?? []).map((row) => [row.id, row]));

  return (
    <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-line pb-8">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Student workspace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest">My enquiries</h1>
        <p className="mt-3 text-sm leading-7 text-muted">See the status of messages to accommodation owners. Mission X does not take booking payments.</p>
      </div>

      {params.sent ? <p role="status" className="mt-6 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-4 text-sm text-forest">Your enquiry was sent to the listing owner.</p> : null}
      {params.withdrawn ? <p role="status" className="mt-6 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-4 text-sm text-forest">Your enquiry has been withdrawn.</p> : null}
      {params.error ? <p role="alert" className="mt-6 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">The enquiry could not be withdrawn.</p> : null}
      {result.error || unitResult.error || propertyResult.error ? (
        <p role="alert" className="mt-6 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">Enquiries could not be loaded. Please refresh the page.</p>
      ) : null}

      <div className="mt-7 space-y-4">
        {(result.data ?? []).length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-line bg-paper px-6 py-12 text-center">
            <h2 className="text-lg font-bold text-forest">No enquiries yet</h2>
            <p className="mt-2 text-sm text-muted">When you contact a published listing, its status will appear here.</p>
            <Link href="/search" className="mt-5 inline-flex text-sm font-bold text-moss">Find accommodation ↗</Link>
          </div>
        ) : (result.data ?? []).map((inquiry) => {
          const unit = units.get(inquiry.listing_unit_id);
          const property = unit ? properties.get(unit.property_id) : undefined;
          return (
            <article key={inquiry.id} className="rounded-[22px] border border-line bg-paper p-5 sm:flex sm:items-start sm:justify-between sm:gap-6">
              <div>
                <h2 className="font-bold text-forest">{property?.title || "Accommodation listing"}</h2>
                <p className="mt-1 text-xs text-muted">{unit?.label || "Rental option"}{property ? " · " + property.locality + ", " + property.city : ""}</p>
                {inquiry.message ? <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-6 text-muted">{inquiry.message}</p> : null}
                <p className="mt-3 text-[11px] text-muted">Sent {new Date(inquiry.created_at).toLocaleString("en-IN")}</p>
              </div>
              <div className="mt-4 shrink-0 sm:mt-0 sm:text-right">
                <span className="inline-flex rounded-full bg-[#edf2e7] px-3 py-1.5 text-xs font-bold text-forest">{statusLabels[inquiry.status] || inquiry.status}</span>
                {(inquiry.status === "new" || inquiry.status === "seen") ? (
                  <form action={withdrawInquiryAction} className="mt-3">
                    <input type="hidden" name="inquiry_id" value={inquiry.id} />
                    <button type="submit" className="text-xs font-bold text-[#8b3e32] underline">Withdraw enquiry</button>
                  </form>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}


export default function InquiriesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading your enquiries…</div>}>
      <InquiriesPageContent searchParams={searchParams} />
    </Suspense>
  );
}
