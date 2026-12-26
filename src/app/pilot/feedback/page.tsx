import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { submitPilotFeedback } from "@/app/pilot/feedback/actions";

export const metadata: Metadata = {
  title: "Share pilot feedback",
};

async function FeedbackContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/sign-in?next=%2Fpilot%2Ffeedback");
  }

  const params = await searchParams;

  return (
    <section className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <Link href="/pilot" className="text-xs font-bold text-moss hover:text-forest">← Back to pilot catalogue</Link>
      <div className="mt-8">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Friends-first product test</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest sm:text-4xl">Help us improve Mission X.</h1>
        <p className="mt-4 text-sm leading-7 text-muted">Tell us what worked, what felt confusing and what you would change. Your feedback is linked to your signed-in account so pilot responses can be organised.</p>
      </div>

      {params.sent === "1" ? (
        <div role="status" className="mt-8 rounded-2xl border border-[#d7e3cf] bg-[#edf3e7] p-5 text-sm leading-7 text-forest">
          Thank you. Your feedback has been saved to the Mission X pilot feedback table.
        </div>
      ) : null}
      {params.error === "invalid" ? (
        <p role="alert" className="mt-8 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">Please provide a rating, choose a section and write between 10 and 2,000 characters.</p>
      ) : null}
      {params.error === "save" ? (
        <p role="alert" className="mt-8 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">We could not save your feedback. Check whether the pilot database migration has been applied.</p>
      ) : null}

      <form action={submitPilotFeedback} className="mt-8 space-y-6 rounded-[24px] border border-line bg-paper p-5 shadow-[0_8px_30px_rgba(23,59,50,0.045)] sm:p-8">
        <fieldset>
          <legend className="text-sm font-bold text-ink">How would you rate your overall experience?</legend>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((score) => (
              <label key={score} className="cursor-pointer">
                <input type="radio" name="overall_rating" value={score} required className="peer sr-only" />
                <span className="flex h-12 items-center justify-center rounded-xl border border-line bg-cream/60 text-sm font-bold text-forest transition peer-checked:border-forest peer-checked:bg-forest peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-moss">{score}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">1 = difficult to use, 5 = very easy to use.</p>
        </fieldset>

        <label className="block">
          <span className="text-sm font-bold text-ink">Which part are you reviewing?</span>
          <select name="area" required defaultValue="" className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm text-ink outline-none focus:border-moss">
            <option value="" disabled>Select a section</option>
            <option value="navigation">Navigation and homepage</option>
            <option value="sample_catalogue">Sample catalogue and cards</option>
            <option value="property_details">Property detail layout</option>
            <option value="search_and_filters">Search and filters</option>
            <option value="account">Sign-in and account</option>
            <option value="mobile_experience">Mobile experience</option>
            <option value="other">Something else</option>
          </select>
        </label>

        <fieldset>
          <legend className="text-sm font-bold text-ink">Would you recommend testing Mission X to another student?</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line px-4 py-3 text-sm text-ink has-[:checked]:border-forest has-[:checked]:bg-[#edf3e7]">
              <input type="radio" name="would_recommend" value="yes" required /> Yes
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line px-4 py-3 text-sm text-ink has-[:checked]:border-forest has-[:checked]:bg-[#edf3e7]">
              <input type="radio" name="would_recommend" value="no" required /> Not yet
            </label>
          </div>
        </fieldset>

        <label className="block">
          <span className="text-sm font-bold text-ink">What should we improve?</span>
          <textarea name="comments" required minLength={10} maxLength={2000} rows={6} placeholder="Tell us what was confusing, missing, slow or especially useful…" className="mt-2 w-full rounded-xl border border-line bg-cream/60 p-4 text-sm leading-7 text-ink outline-none transition placeholder:text-muted/70 focus:border-moss" />
          <span className="mt-2 block text-xs text-muted">Please do not include passwords, private contact details or sensitive personal information.</span>
        </label>

        <button type="submit" className="inline-flex h-12 w-full items-center justify-center rounded-full bg-forest px-6 text-sm font-bold text-white transition hover:bg-forest-deep">Submit pilot feedback ↗</button>
      </form>
      <p className="mt-5 text-xs leading-6 text-muted">Your feedback is visible to you and authorised Mission X administrators. It is not displayed publicly.</p>
    </section>
  );
}

export default function PilotFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-5 py-16 text-sm text-muted sm:px-8">Loading feedback form…</div>}>
      <FeedbackContent searchParams={searchParams} />
    </Suspense>
  );
}
