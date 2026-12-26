import Link from "next/link";
import { signOutAction } from "@/app/auth/actions";
import type { UserSessionSummary } from "@/types/session";

const navItems = [
  { href: "/search", label: "Find a stay" },
  { href: "/owner", label: "List your property" },
  { href: "/#accommodation-types", label: "Accommodation" },
  { href: "/#how-it-works", label: "How it works" },
];

export function SiteHeader({ session }: { session: UserSessionSummary }) {
  const isAuthenticated = session.isAuthenticated;
  const workspaceHref = session.role === "admin" ? "/admin/review" : session.role === "owner" ? "/owner" : "/inquiries";
  const workspaceLabel = session.role === "admin" ? "Admin review" : session.role === "owner" ? "Owner workspace" : "My enquiries";

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Mission X home" className="group flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-forest text-sm font-black tracking-tight text-citrus shadow-sm transition-transform group-hover:-rotate-3">MX</span>
          <span className="text-[19px] font-extrabold tracking-[-0.055em] text-forest">mission <span className="text-moss">x</span></span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => <Link key={item.href} href={item.href} className="text-[13px] font-semibold text-muted transition-colors hover:text-forest">{item.label}</Link>)}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link href={workspaceHref} className="text-[13px] font-semibold text-forest hover:text-moss">{workspaceLabel}</Link>
              <Link href="/account" className="max-w-36 truncate text-[13px] font-semibold text-forest hover:text-moss">{session.fullName || "My account"}</Link>
              <form action={signOutAction}><button type="submit" className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-paper px-5 text-[13px] font-bold text-forest transition hover:border-moss/50 hover:bg-white">Sign out</button></form>
            </>
          ) : (
            <>
              <Link href="/auth/sign-in" className="px-3 py-2 text-[13px] font-bold text-forest transition hover:text-moss">Sign in</Link>
              <Link href="/auth/sign-up" className="inline-flex h-11 items-center justify-center rounded-full bg-forest px-5 text-[13px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-forest-deep">Create account <span className="ml-2 text-citrus" aria-hidden="true">↗</span></Link>
            </>
          )}
        </div>

        <details className="relative md:hidden">
          <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-line bg-paper text-forest [&::-webkit-details-marker]:hidden">
            <span className="sr-only">Open navigation</span>
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </summary>
          <nav aria-label="Mobile navigation" className="absolute right-0 top-14 flex w-64 flex-col gap-1 rounded-2xl border border-line bg-paper p-3 shadow-xl">
            {navItems.map((item) => <Link key={item.href} href={item.href} className="rounded-xl px-4 py-3 text-sm font-semibold text-ink hover:bg-cream">{item.label}</Link>)}
            <div className="my-1 border-t border-line" />
            {isAuthenticated ? (
              <>
                <Link href={workspaceHref} className="rounded-xl px-4 py-3 text-sm font-semibold text-ink hover:bg-cream">{workspaceLabel}</Link>
                <Link href="/account" className="rounded-xl px-4 py-3 text-sm font-semibold text-ink hover:bg-cream">My account</Link>
                <form action={signOutAction}><button type="submit" className="w-full rounded-xl px-4 py-3 text-left text-sm font-semibold text-ink hover:bg-cream">Sign out</button></form>
              </>
            ) : (
              <>
                <Link href="/auth/sign-in" className="rounded-xl px-4 py-3 text-sm font-semibold text-ink hover:bg-cream">Sign in</Link>
                <Link href="/auth/sign-up" className="rounded-xl bg-forest px-4 py-3 text-sm font-bold text-white">Create account ↗</Link>
              </>
            )}
          </nav>
        </details>
      </div>
    </header>
  );
}
