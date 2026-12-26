import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { signUpAction } from "@/app/auth/actions";

export const metadata: Metadata = { title: "Create an account" };

const errorText: Record<string, string> = {
  "invalid-form": "Enter your name, a valid email address and a password with at least 8 characters.",
  "signup-failed": "We could not create your account. The email may already be registered.",
};

async function SignUpContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const params = await searchParams;
  const error = params.error ? errorText[params.error] : undefined;
  const confirmation = params.message === "check-email";

  return (
    <section className="mx-auto grid min-h-[68vh] max-w-6xl items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_0.8fr] lg:py-20">
      <div className="max-w-xl">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Join the community</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-forest sm:text-5xl">A better way to find your next stay.</h1>
        <p className="mt-5 max-w-lg text-sm leading-8 text-muted">Create a student account with your email and password. When phone verification is needed for enquiries or owner actions, the one-time code is sent by SMS. WhatsApp is not required. Owner access is authorised separately.</p>
      </div>

      <div className="rounded-[28px] border border-line bg-paper p-6 shadow-[0_12px_40px_rgba(23,59,50,0.07)] sm:p-8">
        <h2 className="text-xl font-bold tracking-tight text-forest">Create your account</h2>
        <p className="mt-2 text-sm text-muted">It takes only a few details to get started.</p>
        {error ? <p role="alert" className="mt-5 rounded-xl border border-[#ead5ce] bg-[#fff8f5] p-3 text-sm text-[#8b3e32]">{error}</p> : null}
        {confirmation ? <p role="status" className="mt-5 rounded-xl border border-[#d7e3cf] bg-[#edf3e7] p-3 text-sm text-forest">Check your email for a confirmation link. Once confirmed, you can sign in to your account.</p> : null}
        <form action={signUpAction} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-xs font-bold text-ink">Full name</span>
            <input name="display_name" type="text" autoComplete="name" required minLength={2} maxLength={80} className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm text-ink outline-none transition focus:border-moss" placeholder="Your full name" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-ink">Email address</span>
            <input name="email" type="email" autoComplete="email" required maxLength={254} className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm text-ink outline-none transition focus:border-moss" placeholder="you@example.com" />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-ink">Password</span>
            <input name="password" type="password" autoComplete="new-password" required minLength={8} className="mt-2 h-12 w-full rounded-xl border border-line bg-cream/60 px-4 text-sm text-ink outline-none transition focus:border-moss" placeholder="At least 8 characters" />
          </label>
          <button type="submit" className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-full bg-forest px-5 text-sm font-bold text-white transition hover:bg-forest-deep">Create student account ↗</button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">Already registered? <Link href="/auth/sign-in" className="font-bold text-moss hover:text-forest">Sign in</Link></p>
      </div>
    </section>
  );
}

export default function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-5 py-24 text-sm text-muted">Loading registration…</div>}>
      <SignUpContent searchParams={searchParams} />
    </Suspense>
  );
}
