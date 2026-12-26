import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { reviewPropertyListingAction, reviewStudentVerificationAction } from "@/app/admin/review/actions";

export const metadata: Metadata = { title: "Administrator review" };

async function AdminReviewPageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in?next=%2Fadmin%2Freview");

  const roles = await supabase.from("user_roles").select("role").eq("user_id", user.id);
  if (roles.error || !roles.data?.some((row) => row.role === "admin")) redirect("/");

  const [verificationResult, propertyResult] = await Promise.all([
    supabase.from("student_verification_requests")
      .select("id, user_id, applicant_name_snapshot, institution_id, proof_object_path, submitted_at")
      .eq("status", "pending_review").order("submitted_at", { ascending: true }).limit(100),
    supabase.from("properties")
      .select("id, title, property_type, locality, city, state, publication_status, created_at")
      .eq("publication_status", "pending_review").order("submitted_at", { ascending: true }).limit(100),
  ]);

  const verificationRows = verificationResult.data ?? [];
  const propertyRows = propertyResult.data ?? [];
  const institutionIds = [...new Set(verificationRows.map((row) => row.institution_id))];
  const userIds = [...new Set(verificationRows.map((row) => row.user_id))];
  const propertyIds = propertyRows.map((row) => row.id);

  const [institutions, , privateDetails, units, photoRows] = await Promise.all([
    institutionIds.length ? supabase.from("institutions").select("id, name, city").in("id", institutionIds) : Promise.resolve({ data: [], error: null }),
    userIds.length ? supabase.from("profiles").select("id, display_name").in("id", userIds) : Promise.resolve({ data: [], error: null }),
    propertyIds.length ? supabase.from("property_private_details").select("property_id, exact_street_address, owner_contact_name, owner_contact_phone, owner_contact_email").in("property_id", propertyIds) : Promise.resolve({ data: [], error: null }),
    propertyIds.length ? supabase.from("listing_units").select("id, property_id, label, base_rent_inr, rental_basis, available_inventory").in("property_id", propertyIds) : Promise.resolve({ data: [], error: null }),
    propertyIds.length ? supabase.from("property_photos").select("id, property_id, bucket_id, storage_path, status, sort_order").in("property_id", propertyIds).order("sort_order", { ascending: true }) : Promise.resolve({ data: [], error: null }),
  ]);

  const institutionMap = new Map((institutions.data ?? []).map((row) => [row.id, row.name + " · " + row.city]));
  const privateMap = new Map((privateDetails.data ?? []).map((row) => [row.property_id, row]));
  const photosByProperty = new Map<string, typeof photoRows.data>();
  for (const photo of photoRows.data ?? []) {
    const current = photosByProperty.get(photo.property_id) ?? [];
    current.push(photo);
    photosByProperty.set(photo.property_id, current);
  }

  const verificationCards = await Promise.all(verificationRows.map(async (request) => {
    const { data } = await supabase.storage.from("student-verification-proofs").createSignedUrl(request.proof_object_path, 600);
    return { request, proofUrl: data?.signedUrl ?? null };
  }));
  const draftPhotoPreviews = new Map<string, string[]>();
  await Promise.all((photoRows.data ?? []).filter((photo) => photo.bucket_id === "draft-property-photos" && photo.status === "draft").map(async (photo) => {
    const { data } = await supabase.storage.from("draft-property-photos").createSignedUrl(photo.storage_path, 600);
    if (data?.signedUrl) draftPhotoPreviews.set(photo.property_id, [...(draftPhotoPreviews.get(photo.property_id) ?? []), data.signedUrl]);
  }));

  const params = await searchParams;

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-line pb-8">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Restricted administrator area</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest sm:text-4xl">Review queue</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">Review genuine student evidence and owner-submitted property details. Approval is an administrative action; never approve a listing based only on its photos or a self-reported claim.</p>
      </div>

      {params.error ? <p role="alert" className="mt-6 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">A review action failed. Inspect the evidence and pending records, then try again.</p> : null}
      {params.student || params.listing ? <p role="status" className="mt-6 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-4 text-sm text-forest">The review decision was saved.</p> : null}
      {verificationResult.error || propertyResult.error || privateDetails.error || units.error || photoRows.error ? <p role="alert" className="mt-6 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">Some review records could not be loaded.</p> : null}

      <div className="mt-8">
        <div className="flex items-end justify-between gap-3"><h2 className="text-xl font-bold text-forest">Student verification</h2><span className="text-xs text-muted">{verificationRows.length} pending</span></div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {verificationCards.length === 0 ? <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">No student verification requests are waiting.</p> : verificationCards.map(({ request, proofUrl }) => (
            <article key={request.id} className="rounded-[22px] border border-line bg-paper p-5">
              <h3 className="font-bold text-forest">{request.applicant_name_snapshot || "Student account"}</h3>
              <p className="mt-1 text-sm text-muted">{institutionMap.get(request.institution_id) || "Institution"}</p>
              <p className="mt-2 text-xs text-muted">Submitted {new Date(request.submitted_at).toLocaleString("en-IN")}</p>
              {proofUrl ? <a href={proofUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-sm font-bold text-moss underline">Open private evidence ↗</a> : <p className="mt-4 text-xs text-[#8b3e32]">Evidence preview unavailable.</p>}
              <div className="mt-5 flex flex-wrap gap-3">
                <form action={reviewStudentVerificationAction}><input type="hidden" name="request_id" value={request.id} /><input type="hidden" name="decision" value="approved" /><button type="submit" className="h-10 rounded-full bg-forest px-5 text-xs font-bold text-white">Approve student</button></form>
                <form action={reviewStudentVerificationAction}><input type="hidden" name="request_id" value={request.id} /><input type="hidden" name="decision" value="rejected" /><button type="submit" className="h-10 rounded-full border border-line bg-white px-5 text-xs font-bold text-[#8b3e32]">Reject evidence</button></form>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="mt-12">
        <div className="flex items-end justify-between gap-3"><h2 className="text-xl font-bold text-forest">Property listings</h2><span className="text-xs text-muted">{propertyRows.length} pending</span></div>
        <div className="mt-4 grid gap-4">
          {propertyRows.length === 0 ? <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">No property listings are waiting for review.</p> : propertyRows.map((property) => {
            const privateInfo = privateMap.get(property.id);
            const propertyUnits = (units.data ?? []).filter((unit) => unit.property_id === property.id);
            const photos = photosByProperty.get(property.id) ?? [];
            const draftPhotoCount = photos.filter((photo) => photo.bucket_id === "draft-property-photos" && photo.status === "draft").length;
            const approvedPhotoCount = photos.filter((photo) => photo.bucket_id === "property-photos" && photo.status === "approved").length;
            return (
              <article key={property.id} className="rounded-[22px] border border-line bg-paper p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-moss">{property.property_type.replaceAll("_", " ")}</p><h3 className="mt-2 text-lg font-bold text-forest">{property.title}</h3><p className="mt-1 text-sm text-muted">{property.locality}, {property.city}, {property.state}</p></div>
                  <span className="rounded-full bg-[#fff5dc] px-3 py-1.5 text-xs font-bold text-[#77602b]">Pending moderation</span>
                </div>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-cream/70 p-4 text-sm">
                    <h4 className="font-bold text-ink">Private owner / address review</h4>
                    <p className="mt-2 text-muted">{privateInfo?.exact_street_address || "No exact address"}</p>
                    <p className="mt-1 text-muted">{privateInfo?.owner_contact_name || "No contact name"} · {privateInfo?.owner_contact_phone || "No phone"}</p>
                    <p className="mt-1 break-all text-xs text-muted">{privateInfo?.owner_contact_email || "No email"}</p>
                    <p className="mt-3 text-xs text-muted">Confirm the owner’s authority to list this property independently before publication.</p>
                  </div>
                  <div className="rounded-xl bg-cream/70 p-4 text-sm">
                    <h4 className="font-bold text-ink">Rental options</h4>
                    {propertyUnits.map((unit) => <p key={unit.id} className="mt-2 text-muted">{unit.label} · ₹{Number(unit.base_rent_inr).toLocaleString("en-IN")} · {unit.rental_basis.replaceAll("_", " ")} · {unit.available_inventory} available</p>)}
                    <p className="mt-3 text-xs text-muted">{draftPhotoCount} private draft photo(s) awaiting approval; {approvedPhotoCount} already approved. Only approved genuine photographs can be made public.</p>
                    {(draftPhotoPreviews.get(property.id) ?? []).map((url) => <a key={url} href={url} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-xs font-bold text-moss underline">Preview submitted photograph ↗</a>)}
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <form action={reviewPropertyListingAction}><input type="hidden" name="property_id" value={property.id} /><input type="hidden" name="decision" value="approved" /><button type="submit" disabled={draftPhotoCount < 1 && approvedPhotoCount < 1} className="h-10 rounded-full bg-forest px-5 text-xs font-bold text-white disabled:opacity-40">Approve photos and publish</button></form>
                  <form action={reviewPropertyListingAction}><input type="hidden" name="property_id" value={property.id} /><input type="hidden" name="decision" value="rejected" /><button type="submit" className="h-10 rounded-full border border-line bg-white px-5 text-xs font-bold text-[#8b3e32]">Reject listing</button></form>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}


export default function AdminReviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading administrator review queue…</div>}>
      <AdminReviewPageContent searchParams={searchParams} />
    </Suspense>
  );
}
