import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { updateAccountProfile } from "@/app/account/actions";

export const metadata: Metadata = { title: "Your account" };

const messageText: Record<string, string> = {
  "invalid-profile": "Enter a name between 2 and 80 characters.",
  "invalid-institution": "Choose an available institution from the list.",
  "save-failed": "Your profile could not be updated. Please try again.",
};

async function AccountContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in?next=%2Faccount");

  const [profileResult, rolesResult, institutionsResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, institution_id, verification_status, account_status, phone_verified_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase.from("institutions").select("id, name, city").eq("is_active", true).order("name").limit(100),
  ]);

  const params = await searchParams;
  const roles = (rolesResult.data ?? []).map((row) => String(row.role));
  const roleLabel = rolesResult.error ? "Access details unavailable" : roles.includes("admin") ? "Administrator" : roles.includes("owner") ? "Property owner" : roles.includes("student") ? "Student" : "No role assigned";
  const profile = profileResult.data;
  const displayName =
    profile?.display_name?.trim() ||
    (typeof user.user_metadata?.display_name === "string" ? user.user_metadata.display_name : "") ||
    user.email?.split("@")[0] ||
    "Student";
  const selectedInstitution = profile?.institution_id ?? "";
  const errorMessage = params.error ? messageText[params.error] : undefined;

  return (
    <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Mission X account</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest sm:text-4xl">Your account</h1>
          <p className="mt-3 text-sm text-muted">Manage the profile information connected to your account.</p>
        </div>
        <Link href="/search" className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-paper px-5 text-sm font-bold text-forest transition hover:border-moss/50">Explore stays ↗</Link>
      </div>

      {params.saved === "1" ? <p role="status" className="mt-6 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-4 text-sm text-forest">Your profile has been updated.</p> : null}
      {errorMessage ? <p role="alert" className="mt-6 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">{errorMessage}</p> : null}
      {profileResult.error ? <p role="alert" className="mt-6 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">Some profile details could not be loaded. Refresh the page to try again.</p> : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <aside className="h-fit rounded-[24px] border border-line bg-paper p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf3e7] text-lg font-black text-forest" aria-hidden="true">MX</div>
          <h2 className="mt-4 text-lg font-bold text-forest">{displayName}</h2>
          <p className="mt-1 break-all text-sm text-muted">{user.email || "No email address"}</p>
          <div className="mt-6 space-y-4 border-t border-line pt-5 text-sm">
            <div className="flex items-center justify-between gap-3"><span className="text-muted">Account role</span><span className="font-semibold text-ink">{roleLabel}</span></div>
            <div className="flex items-center justify-between gap-3"><span className="text-muted">Email</span><span className="font-semibold text-ink">{user.email_confirmed_at ? "Confirmed" : "Not confirmed"}</span></div>
            <div className="flex items-center justify-between gap-3"><span className="text-muted">Phone</span><span className="font-semibold text-ink">{profile?.phone_verified_at ? "Verified" : "Not verified"}</span></div>
            <div className="flex items-center justify-between gap-3"><span className="text-muted">Student verification</span><span className="font-semibold capitalize text-ink">{(profile?.verification_status || "unverified").replaceAll("_", " ")}</span></div>
            <div className="flex items-center justify-between gap-3"><span className="text-muted">Account status</span><span className="font-semibold capitalize text-ink">{(profile?.account_status || "unknown").replaceAll("_", " ")}</span></div>
          </div>
          <div className="mt-6 grid gap-2 border-t border-line pt-5">
            <Link href="/account/phone" className="rounded-xl bg-[#edf2e7] px-4 py-3 text-sm font-bold text-forest hover:bg-[#e3ebdc]">Verify phone number ↗</Link>
            <Link href="/account/verification" className="rounded-xl border border-line bg-white px-4 py-3 text-sm font-bold text-forest hover:border-moss/50">Verify student status ↗</Link>
            <Link href="/inquiries" className="rounded-xl border border-line bg-white px-4 py-3 text-sm font-bold text-forest hover:border-moss/50">My enquiries ↗</Link>
          </div>
        </aside>

        <div className="rounded-[24px] border border-line bg-paper p-6 sm:p-8">
          <h2 className="text-xl font-bold tracking-tight text-forest">Profile details</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Keep your name and institution up to date. Your email is managed securely through sign-in.</p>
          <form action={updateAccountProfile} className="mt-6 space-y-5">
            <label className="block">
              <span className="text-xs font-bold text-ink">Full name</span>
              <input name="display_name" type="text" required minLength={2} maxLength={80} defaultValue={displayName} className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm text-ink outline-none transition focus:border-moss" />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-ink">College / institution</span>
              <select name="institution_id" defaultValue={selectedInstitution} className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm text-ink outline-none transition focus:border-moss">
                <option value="">Not selected</option>
                {(institutionsResult.data ?? []).map((institution) => (
                  <option key={institution.id} value={institution.id}>{institution.name} · {institution.city}</option>
                ))}
              </select>
              {institutionsResult.error ? <span className="mt-2 block text-xs text-muted">Institution choices are temporarily unavailable; you can still update your name.</span> : null}
            </label>
            <button type="submit" disabled={Boolean(profileResult.error)} className="inline-flex h-12 items-center justify-center rounded-full bg-forest px-6 text-sm font-bold text-white transition hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-50">Save profile</button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted sm:px-8">Loading your account…</div>}>
      <AccountContent searchParams={searchParams} />
    </Suspense>
  );
}
