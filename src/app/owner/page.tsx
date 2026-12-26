import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import {
  createOwnerListingDraftAction,
  requestOwnerAccessAction,
  submitPropertyForReviewAction,
  uploadOwnerPhotosAction,
} from "@/app/owner/actions";

export const metadata: Metadata = {
  title: "Owner workspace",
  description: "Submit genuine student accommodation listings for Mission X review.",
};

const notices: Record<string, string> = {
  "owner-access": "Owner access is not active yet. Request it below, then refresh this page.",
  "owner-request": "We could not enable owner access. Please try again.",
  "phone-required": "Verify your phone number before creating a property listing.",
  "invalid-listing": "Check the property type, rent, room-sharing and availability fields.",
  "save-failed": "The draft could not be saved. Please review the details and try again.",
  "invalid-property": "That property could not be found under your account.",
  "photo-count": "Choose between one and six photographs at a time.",
  "invalid-photo": "Use JPG, PNG or WebP images up to 10 MB each.",
  "photo-upload": "A photograph could not be uploaded. Check your connection and try again.",
  "photo-save": "The image uploaded but its record could not be saved. Contact support before retrying.",
  "submit-failed": "The listing could not be submitted. Add at least one active rental unit and the private address before submitting.",
};

const statusLabel: Record<string, string> = {
  draft: "Draft",
  pending_review: "Waiting for review",
  published: "Published",
  rejected: "Changes requested",
  suspended: "Suspended",
  archived: "Archived",
};

async function OwnerPageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in?next=%2Fowner");

  const [rolesResult, profileResult] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase.from("profiles").select("phone_verified_at").eq("id", user.id).maybeSingle(),
  ]);

  if (rolesResult.error) {
    return <section className="mx-auto max-w-5xl px-5 py-20 text-sm text-muted">Owner access could not be checked. Please refresh the page.</section>;
  }

  const roles = (rolesResult.data ?? []).map((row) => String(row.role));
  const isOwner = roles.includes("owner");
  const params = await searchParams;
  const errorCode = typeof params.error === "string" ? params.error : "";
  const message = notices[errorCode];

  const propertiesResult = isOwner
    ? await supabase.from("properties")
        .select("id, title, locality, city, publication_status, created_at")
        .order("created_at", { ascending: false })
        .limit(50)
    : { data: [], error: null };

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Mission X partner area</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest sm:text-4xl">Owner workspace</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">Submit genuine PG, flat and residential mess listings. Every new listing stays private until a Mission X administrator checks the details and publishes it.</p>
        </div>
        {isOwner ? <Link href="/owner/inquiries" className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-paper px-5 text-sm font-bold text-forest">View enquiries ↗</Link> : null}
      </div>

      {message ? <p role="alert" className="mt-6 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">{message}</p> : null}
      {params.created ? <p role="status" className="mt-6 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-4 text-sm text-forest">Your draft listing has been created. Add genuine photographs, then submit it for review.</p> : null}
      {params.photos ? <p role="status" className="mt-6 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-4 text-sm text-forest">Your photographs are stored privately and await moderation.</p> : null}
      {params.submitted ? <p role="status" className="mt-6 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-4 text-sm text-forest">Your listing is now in the administrator review queue.</p> : null}
      {propertiesResult.error ? <p role="alert" className="mt-6 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">Your property list could not be loaded.</p> : null}

      {!isOwner ? (
        <div className="mt-8 max-w-3xl rounded-[24px] border border-line bg-paper p-7 sm:p-9">
          <h2 className="text-xl font-bold text-forest">Start as a property owner</h2>
          <p className="mt-3 text-sm leading-7 text-muted">Request owner workspace access using your signed-in account. This grants permission to prepare private drafts; it does not verify ownership or publish a property. Mission X reviews each listing before it becomes public.</p>
          <form action={requestOwnerAccessAction} className="mt-6">
            <button type="submit" className="inline-flex h-12 items-center justify-center rounded-full bg-forest px-6 text-sm font-bold text-white hover:bg-forest-deep">Request owner access ↗</button>
          </form>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
            <div className="rounded-[24px] border border-line bg-paper p-6 sm:p-8">
              <h2 className="text-xl font-bold text-forest">Your listings</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Drafts and submitted properties are visible only to you and authorised reviewers until publication.</p>
              <div className="mt-6 space-y-3">
                {(propertiesResult.data ?? []).length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-line px-4 py-7 text-center text-sm text-muted">You have not created a property yet.</p>
                ) : (propertiesResult.data ?? []).map((property) => (
                  <div key={property.id} className="rounded-2xl border border-line p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-ink">{property.title}</h3>
                        <p className="mt-1 text-xs text-muted">{property.locality}, {property.city}</p>
                      </div>
                      <span className="rounded-full bg-[#edf2e7] px-3 py-1 text-[11px] font-bold text-forest">{statusLabel[property.publication_status] || property.publication_status}</span>
                    </div>
                    {property.publication_status === "draft" || property.publication_status === "rejected" ? (
                      <div className="mt-4 grid gap-3">
                        <form action={uploadOwnerPhotosAction} className="flex flex-col gap-3 rounded-xl bg-cream/70 p-3 sm:flex-row sm:items-end">
                          <input type="hidden" name="property_id" value={property.id} />
                          <label className="min-w-0 flex-1 text-xs font-semibold text-ink">
                            Add up to six genuine property photos (JPG, PNG or WebP)
                            <input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple required className="mt-2 block w-full text-xs text-muted" />
                          </label>
                          <button type="submit" className="h-10 rounded-full border border-line bg-white px-4 text-xs font-bold text-forest">Upload photos</button>
                        </form>
                        <form action={submitPropertyForReviewAction}>
                          <input type="hidden" name="property_id" value={property.id} />
                          <button type="submit" className="h-10 rounded-full bg-forest px-4 text-xs font-bold text-white">Submit for review ↗</button>
                        </form>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-line bg-paper p-6 sm:p-8">
              <h2 className="text-xl font-bold text-forest">Create a property draft</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Enter genuine details only. The exact address and owner contact details are stored privately and are not shown in public search.</p>
              {!profileResult.data?.phone_verified_at ? (
                <p className="mt-4 rounded-xl border border-[#ead9ad] bg-[#fff9e9] p-4 text-sm leading-6 text-[#6d6149]">A verified phone number is required before creating a listing. <Link href="/account/phone" className="font-bold underline">Verify your number</Link>.</p>
              ) : null}
              <form action={createOwnerListingDraftAction} className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-bold text-ink">Property name
                  <input name="title" required minLength={4} maxLength={120} placeholder="Property's actual name" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-ink">Property type
                  <select name="property_type" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal">
                    <option value="pg">PG accommodation</option><option value="flat">Student flat</option><option value="residential_mess">Residential mess</option>
                  </select>
                </label>
                <label className="text-xs font-bold text-ink">Rental structure
                  <select name="rental_mode" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal">
                    <option value="sub_units">Separate rooms / beds</option><option value="entire_property">Entire property</option>
                  </select>
                </label>
                <label className="text-xs font-bold text-ink">Locality
                  <input name="locality" required minLength={2} maxLength={100} placeholder="e.g. New Town" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-ink">City
                  <input name="city" required defaultValue="Kolkata" maxLength={80} className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-ink">State
                  <input name="state" required defaultValue="West Bengal" maxLength={80} className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-ink">Postal code (optional)
                  <input name="postal_code" maxLength={12} inputMode="numeric" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-ink">Nearby public landmark (optional)
                  <input name="public_landmark" maxLength={120} className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="sm:col-span-2 text-xs font-bold text-ink">Exact street address (private)
                  <input name="exact_street_address" required minLength={8} maxLength={300} placeholder="Building and street address" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="sm:col-span-2 text-xs font-bold text-ink">Description
                  <textarea name="description" maxLength={2000} rows={3} className="mt-2 w-full rounded-xl border border-line bg-cream/60 px-3 py-3 text-sm font-normal" placeholder="Describe the property, access and facilities." />
                </label>
                <div className="sm:col-span-2 border-t border-line pt-4"><h3 className="text-sm font-bold text-forest">First room / rental option</h3></div>
                <label className="text-xs font-bold text-ink">Unit label
                  <input name="unit_label" required defaultValue="Available room" maxLength={80} className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-ink">Rent (₹ / month)
                  <input name="base_rent_inr" type="number" required min="0" step="1" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-ink">Rent charged
                  <select name="rental_basis" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal">
                    <option value="per_bed">Per bed</option><option value="per_room">Per room</option><option value="entire_property">Entire property</option>
                  </select>
                </label>
                <label className="text-xs font-bold text-ink">Expected occupants
                  <input name="expected_occupants" type="number" required min="1" max="20" defaultValue="1" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-ink">Beds / rooms available
                  <input name="total_inventory" type="number" required min="1" max="100" defaultValue="1" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-ink">People sharing a room (per-bed only)
                  <input name="room_sharing_size" type="number" min="1" max="20" placeholder="e.g. 3" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal" />
                </label>
                <label className="text-xs font-bold text-ink">Gender policy
                  <select name="gender_policy" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal">
                    <option value="any">Any</option><option value="boys">Boys</option><option value="girls">Girls</option><option value="co_ed">Co-ed</option>
                  </select>
                </label>
                <label className="text-xs font-bold text-ink">Food
                  <select name="food_policy" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal">
                    <option value="student_arranged">Student arranged</option><option value="included">Included</option><option value="optional_paid">Optional paid</option>
                  </select>
                </label>
                <label className="text-xs font-bold text-ink">Wi-Fi
                  <select name="wifi_policy" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal">
                    <option value="not_provided">Not provided</option><option value="included">Included</option><option value="optional_paid">Optional paid</option><option value="student_arranged">Student arranged</option>
                  </select>
                </label>
                <label className="text-xs font-bold text-ink">Water
                  <select name="water_policy" className="mt-2 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-sm font-normal">
                    <option value="included">Included</option><option value="not_provided">Not provided</option><option value="optional_paid">Optional paid</option><option value="student_arranged">Student arranged</option>
                  </select>
                </label>
                <label className="flex items-center gap-3 text-xs font-bold text-ink sm:col-span-2">
                  <input type="checkbox" name="has_ac" className="h-4 w-4 accent-[#245747]" /> Air conditioning available
                </label>
                <label className="sm:col-span-2 text-xs font-bold text-ink">Unit details (optional)
                  <textarea name="unit_description" rows={2} maxLength={1000} className="mt-2 w-full rounded-xl border border-line bg-cream/60 px-3 py-3 text-sm font-normal" />
                </label>
                <button type="submit" disabled={!profileResult.data?.phone_verified_at} className="sm:col-span-2 inline-flex h-12 items-center justify-center rounded-full bg-forest px-6 text-sm font-bold text-white hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-50">Save genuine property draft ↗</button>
              </form>
            </div>
          </div>
          <p className="mt-6 text-xs leading-6 text-muted">Mission X does not process rent or booking payments in this release. Public listings appear only after moderator approval and genuine photographs are approved.</p>
        </>
      )}
    </section>
  );
}


export default function OwnerPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading owner workspace…</div>}>
      <OwnerPageContent searchParams={searchParams} />
    </Suspense>
  );
}
