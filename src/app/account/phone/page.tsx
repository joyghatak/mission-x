import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requestPhoneOtpAction, verifyPhoneOtpAction } from "@/app/account/phone/actions";

export const metadata: Metadata = { title: "Verify phone number" };

const messages: Record<string, string> = {
  "phone-format": "Enter your mobile number with its country code, for example +919876543210.",
  provider: "Phone authentication is not enabled for this Supabase project yet. Enable Phone under Supabase Authentication providers and configure an SMS provider.",
  send: "The verification code could not be sent. Check the number and try again.",
  "otp-format": "Enter the phone number and the code sent to it.",
  "otp-invalid": "That code is invalid or expired. Request another code and try again.",
};

async function VerifyPhoneContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in?next=%2Faccount%2Fphone");

  const profile = await supabase.from("profiles").select("phone, phone_verified_at").eq("id", user.id).maybeSingle();
  const params = await searchParams;
  const errorCode = typeof params.error === "string" ? params.error : "";
  const message = messages[errorCode];
  const pendingPhone = typeof user.phone === "string" ? user.phone : "";

  return (
    <section className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <Link href="/account" className="text-xs font-bold text-moss">← Back to account</Link>
      <div className="mt-6 rounded-[24px] border border-line bg-paper p-6 sm:p-8">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Account security</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest">Verify your phone</h1>
        <p className="mt-3 text-sm leading-7 text-muted">A verified phone number helps protect owner enquiries and listing submissions. We send the one-time verification code to this number by SMS, not WhatsApp. Use an international format beginning with + and your country code.</p>
        {message ? <p role="alert" className="mt-5 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-4 text-sm text-[#8b3e32]">{message}</p> : null}
        {params.sent ? <p role="status" className="mt-5 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-4 text-sm text-forest">A code has been requested. Enter it below after receiving the SMS.</p> : null}
        {params.verified || profile.data?.phone_verified_at ? <p role="status" className="mt-5 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-4 text-sm text-forest">Your phone number is verified.</p> : null}
        <div className="mt-7 grid gap-6">
          <form action={requestPhoneOtpAction} className="space-y-3">
            <label className="block text-xs font-bold text-ink">Mobile number
              <input name="phone" type="tel" required defaultValue={pendingPhone || profile.data?.phone || ""} placeholder="+919876543210" autoComplete="tel" className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm font-normal outline-none focus:border-moss" />
            </label>
            <button type="submit" className="h-11 rounded-full bg-forest px-6 text-sm font-bold text-white">Send verification code</button>
          </form>
          <div className="border-t border-line pt-6">
            <h2 className="font-bold text-forest">Enter SMS code</h2>
            <form action={verifyPhoneOtpAction} className="mt-3 space-y-3">
              <label className="block text-xs font-bold text-ink">Phone number used above
                <input name="phone" type="tel" required defaultValue={pendingPhone || profile.data?.phone || ""} placeholder="+919876543210" className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm font-normal outline-none focus:border-moss" />
              </label>
              <label className="block text-xs font-bold text-ink">One-time code
                <input name="token" type="text" inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={8} placeholder="Enter SMS code" className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm font-normal outline-none focus:border-moss" />
              </label>
              <button type="submit" className="h-11 rounded-full border border-line bg-white px-6 text-sm font-bold text-forest">Verify number</button>
            </form>
          </div>
        </div>
        <p className="mt-6 text-xs leading-6 text-muted">SMS verification requires Phone Auth and a working SMS provider to be configured in Supabase. Standard SMS charges and provider limits may apply.</p>
      </div>
    </section>
  );
}


export default function VerifyPhonePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading phone verification…</div>}>
      <VerifyPhoneContent searchParams={searchParams} />
    </Suspense>
  );
}
