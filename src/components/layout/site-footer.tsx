import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr] md:py-16">
        <div className="max-w-sm">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-xs font-black text-citrus">MX</span>
            <span className="text-lg font-extrabold tracking-[-0.05em] text-forest">mission <span className="text-moss">x</span></span>
          </Link>
          <p className="mt-5 text-sm leading-7 text-muted">
            A clearer way for students to discover accommodation in Kolkata.
            Compare the details that matter and make your next move with confidence.
          </p>
        </div>

        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">Explore</h2>
          <div className="mt-5 flex flex-col gap-3 text-sm font-medium text-ink">
            <Link href="/search" className="transition hover:text-moss">All accommodation</Link>
            <Link href="/search?category=pg" className="transition hover:text-moss">PG accommodation</Link>
            <Link href="/search?category=flat" className="transition hover:text-moss">Student flats</Link>
            <Link href="/search?category=residential_mess" className="transition hover:text-moss">Residential mess</Link>
          </div>
        </div>

        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">Mission X</h2>
          <div className="mt-5 flex flex-col gap-3 text-sm font-medium text-ink">
            <Link href="/#how-it-works" className="transition hover:text-moss">How it works</Link>
            <Link href="/privacy" className="transition hover:text-moss">Privacy notice</Link>
            <Link href="/terms" className="transition hover:text-moss">Terms of use</Link>
            <Link href="/search" className="transition hover:text-moss">Find a stay</Link>
            <Link href="/pilot" className="transition hover:text-moss">Friends pilot catalogue</Link>
            <Link href="/pilot/feedback" className="transition hover:text-moss">Share pilot feedback</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© 2026 Mission X. Kolkata, West Bengal.</p>
          <p>Clearer accommodation discovery, built around student needs.</p>
        </div>
      </div>
    </footer>
  );
}
