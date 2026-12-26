import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { signInAction } from "@/app/auth/actions";

export const metadata: Metadata = { title: "Sign in" };

const errorText: Record<string, string> = {
  "invalid-form": "Enter a valid email address and password.",
  "invalid-credentials": "The email or password was not recognised. Please try again.",
  confirmation: "That confirmation link is invalid or has expired. Request a new one.",
  configuration: "Authentication is not configured yet. Please try again later.",
};

async function SignInContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const message = params.error ? errorText[params.error] : undefined;

  return (
    <section className="mx-auto grid min-h-[68vh] max-w-6xl items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_0.8fr] lg:py-20">
      <div className="max-w-xl">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Your JoyPlace account</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-forest sm:text-5xl">Welcome back.</h1>
        <p className="mt-5 max-w-lg text-sm leading-8 text-muted">Sign in with your email and password. Any required phone verification is handled separately through SMS; you do not need a WhatsApp account.</p>
        <div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold text-muted">
          <span className="rounded-full border border-line bg-paper px-4 py-2">Student-first discovery</span>
          <span className="rounded-full border border-line bg-paper px-4 py-2">Clear listing details</span>
        </div>
      </div>

      <div className="rounded-[28px] border border-line bg-paper p-6 shadow-[0_12px_40px_rgba(23,59,50,0.07)] sm:p-8">
        <h2 className="text-xl font-bold tracking-tight text-forest">Sign in</h2>
        <p className="mt-2 text-sm text-muted">Use the email address associated with your account.</p>
        {message ? <p role="alert" className="mt-5 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-3 text-sm text-[#8b3e32]">{message}</p> : null}
        <form action={signInAction} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={params.next || "/account"} />
          <label className="block">
            <span className="text-xs font-bold text-ink">Email address</span>
            <input name="email" type="email" autoComplete="email" required maxLength={254} className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm text-ink outline-none transition focus:border-moss" placeholder="you@example.com" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-ink">Password</span>
            <input name="password" type="password" autoComplete="current-password" required className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm text-ink outline-none transition focus:border-moss" placeholder="Your password" />
          </label>
          <button type="submit" className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-full bg-forest px-5 text-sm font-bold text-white transition hover:bg-forest-deep">Sign in to JoyPlace ↗</button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">New to JoyPlace? <Link href="/auth/sign-up" className="font-bold text-moss hover:text-forest">Create an account</Link></p>
      </div>
    </section>
  );
}

export default function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-5 py-24 text-sm text-muted">Loading sign-in…</div>}>
      <SignInContent searchParams={searchParams} />
    </Suspense>
  );
}
