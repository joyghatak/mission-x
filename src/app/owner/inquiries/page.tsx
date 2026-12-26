import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { updateOwnerInquiryStatusAction } from "@/app/inquiries/actions";

export const metadata: Metadata = { title: "Owner enquiries" };

const statuses = ["new", "seen", "responded", "closed"];

async function OwnerInquiriesPageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in?next=%2Fowner%2Finquiries");

  const roles = await supabase.from("user_roles").select("role").eq("user_id", user.id);
  if (roles.error || !roles.data?.some((row) => row.role === "owner")) redirect("/owner");

  const params = await searchParams;
  const result = await supabase
    .from("contact_inquiries")
    .select("id, listing_unit_id, message, contact_sharing_consent, student_name_snapshot, student_phone_snapshot, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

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
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Owner workspace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest">Incoming enquiries</h1>
        <p className="mt-3 text-sm leading-7 text-muted">Student phone numbers are shown only when the student expressly agrees to share them for that enquiry.</p>
      </div>
      {params.updated ? <p role="status" className="mt-6 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-4 text-sm text-forest">Enquiry status updated.</p> : null}
      {params.error || result.error || unitResult.error || propertyResult.error ? <p role="alert" className="mt-6 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">Enquiries could not be loaded or updated.</p> : null}

      <div className="mt-7 space-y-4">
        {(result.data ?? []).length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-line bg-paper px-6 py-12 text-center text-sm text-muted">New student enquiries will appear here when your published listings receive a message.</div>
        ) : (result.data ?? []).map((inquiry) => {
          const unit = units.get(inquiry.listing_unit_id);
          const property = unit ? properties.get(unit.property_id) : undefined;
          return (
            <article key={inquiry.id} className="rounded-[22px] border border-line bg-paper p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-forest">{property?.title || "Your listing"}</h2>
                  <p className="mt-1 text-xs text-muted">{unit?.label || "Rental option"} · {property?.locality || "Location not available"}</p>
                </div>
                <span className="rounded-full bg-[#edf2e7] px-3 py-1.5 text-xs font-bold capitalize text-forest">{inquiry.status}</span>
              </div>
              <p className="mt-4 text-sm font-semibold text-ink">{inquiry.student_name_snapshot}</p>
              {inquiry.message ? <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted">{inquiry.message}</p> : null}
              {inquiry.contact_sharing_consent && inquiry.student_phone_snapshot ? (
                <p className="mt-3 text-sm font-bold text-forest">Phone shared with consent: {inquiry.student_phone_snapshot}</p>
              ) : (
                <p className="mt-3 text-xs text-muted">The student has not consented to share a phone number.</p>
              )}
              <p className="mt-3 text-[11px] text-muted">Received {new Date(inquiry.created_at).toLocaleString("en-IN")}</p>
              {inquiry.status !== "closed" ? (
                <form action={updateOwnerInquiryStatusAction} className="mt-4 flex flex-wrap items-center gap-3">
                  <input type="hidden" name="inquiry_id" value={inquiry.id} />
                  <label className="text-xs font-bold text-muted">Update status
                    <select name="status" defaultValue={inquiry.status === "new" ? "seen" : inquiry.status} className="ml-2 h-9 rounded-lg border border-line bg-cream px-2 text-xs text-ink">
                      {statuses.filter((status) => status !== "new").map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </label>
                  <button type="submit" className="h-9 rounded-full bg-forest px-4 text-xs font-bold text-white">Save status</button>
                </form>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}


export default function OwnerInquiriesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading owner enquiries…</div>}>
      <OwnerInquiriesPageContent searchParams={searchParams} />
    </Suspense>
  );
}
