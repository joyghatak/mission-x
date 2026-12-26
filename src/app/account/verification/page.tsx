import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { submitStudentVerificationAction } from "@/app/account/verification/actions";

export const metadata: Metadata = { title: "Student verification" };

const messages: Record<string, string> = {
  institution: "Choose an active college or institution.",
  file: "Choose one PDF, JPG, PNG or WebP file no larger than 10 MB.",
  upload: "The private verification file could not be uploaded.",
  pending: "You already have a request awaiting review.",
  save: "The verification request could not be saved. Please try again.",
};

async function StudentVerificationContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in?next=%2Faccount%2Fverification");

  const [requests, institutions] = await Promise.all([
    supabase.from("student_verification_requests")
      .select("id, institution_id, proof_object_path, status, submitted_at")
      .order("submitted_at", { ascending: false }).limit(5),
    supabase.from("institutions").select("id, name, city").eq("is_active", true).order("name").limit(200),
  ]);
  const params = await searchParams;
  const errorCode = typeof params.error === "string" ? params.error : "";
  const message = messages[errorCode];
  const institutionMap = new Map((institutions.data ?? []).map((row) => [row.id, row.name + " · " + row.city]));
  const hasPending = (requests.data ?? []).some((row) => row.status === "pending_review");

  return (
    <section className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <Link href="/account" className="text-xs font-bold text-moss">← Back to account</Link>
      <div className="mt-6 rounded-[24px] border border-line bg-paper p-6 sm:p-8">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Student eligibility</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest">Verify student status</h1>
        <p className="mt-3 text-sm leading-7 text-muted">Submit a current college ID card or admission/fee document that shows your name and institution. Do not upload Aadhaar, bank details, passwords or unrelated personal documents. The file is stored privately and can be accessed only by you and authorised reviewers.</p>
        {message ? <p role="alert" className="mt-5 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">{message}</p> : null}
        {params.sent ? <p role="status" className="mt-5 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-4 text-sm text-forest">Your request is in the verification queue.</p> : null}
        <div className="mt-7">
          <h2 className="font-bold text-forest">Your verification requests</h2>
          {requests.error ? <p className="mt-3 text-sm text-muted">Request status is temporarily unavailable.</p> : (
            <div className="mt-3 space-y-2">
              {(requests.data ?? []).length === 0 ? <p className="rounded-xl border border-dashed border-line p-4 text-sm text-muted">No verification request submitted yet.</p> : (requests.data ?? []).map((request) => (
                <div key={request.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4">
                  <div><p className="text-sm font-semibold text-ink">{institutionMap.get(request.institution_id) || "Institution"}</p><p className="mt-1 text-xs capitalize text-muted">{request.status.replaceAll("_", " ")}</p></div>
                  <time className="text-xs text-muted">{new Date(request.submitted_at).toLocaleDateString("en-IN")}</time>
                </div>
              ))}
            </div>
          )}
        </div>

        {!hasPending ? (
          <form action={submitStudentVerificationAction} className="mt-8 space-y-4 border-t border-line pt-7">
            <h2 className="font-bold text-forest">Submit verification</h2>
            <label className="block text-xs font-bold text-ink">College / institution
              <select name="institution_id" required className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm font-normal">
                <option value="">Select your institution</option>
                {(institutions.data ?? []).map((institution) => <option key={institution.id} value={institution.id}>{institution.name} · {institution.city}</option>)}
              </select>
            </label>
            <label className="block text-xs font-bold text-ink">Student proof document
              <input type="file" name="proof" required accept="image/jpeg,image/png,image/webp,application/pdf" className="mt-2 block w-full text-sm font-normal text-muted" />
            </label>
            <button type="submit" disabled={Boolean(institutions.error) || (institutions.data ?? []).length === 0} className="h-11 rounded-full bg-forest px-6 text-sm font-bold text-white disabled:opacity-50">Submit for review ↗</button>
          </form>
        ) : <p className="mt-7 rounded-xl bg-[#edf2e7] p-4 text-sm text-forest">A request is already pending. You can submit another after it has been reviewed.</p>}
      </div>
    </section>
  );
}


export default function StudentVerificationPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading student verification…</div>}>
      <StudentVerificationContent searchParams={searchParams} />
    </Suspense>
  );
}
