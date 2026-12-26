import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="container-page py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-xs font-bold text-white">
                MX
              </span>
              <span className="font-display text-base font-semibold text-ink">
                Mission X
              </span>
            </div>
            <p className="text-sm leading-relaxed text-ink-secondary">
              Student accommodation discovery for Kolkata — built for transparent
              rent comparisons near UEM Kolkata, New Town, and Salt Lake.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Accommodation
            </h3>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/search?category=pg" className="hover:text-brand">
                  PG Accommodation
                </Link>
              </li>
              <li>
                <Link href="/search?category=flat" className="hover:text-brand">
                  Student Flats
                </Link>
              </li>
              <li>
                <Link
                  href="/search?category=residential_mess"
                  className="hover:text-brand"
                >
                  Residential Mess
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-brand">
                  All Listings
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Kolkata Student Hubs
            </h3>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/search?q=UEM+Kolkata" className="hover:text-brand">
                  UEM Kolkata &amp; Action Area III
                </Link>
              </li>
              <li>
                <Link href="/search?q=New+Town" className="hover:text-brand">
                  New Town Action Area I &amp; II
                </Link>
              </li>
              <li>
                <Link href="/search?q=Salt+Lake" className="hover:text-brand">
                  Salt Lake Sector V &amp; Karunamoyee
                </Link>
              </li>
              <li>
                <Link href="/search?q=Rajarhat" className="hover:text-brand">
                  Rajarhat &amp; Chinar Park
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Platform
            </h3>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/auth/sign-up" className="hover:text-brand">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link href="/auth/sign-in" className="hover:text-brand">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-brand">
                  Account &amp; Inquiries
                </Link>
              </li>
              <li>
                <Link href="/demo" className="hover:text-brand">
                  Owner Workspace Preview
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Mission X. Kolkata, West Bengal.</p>
          <p>
            Exact property addresses and owner contact details are shared only
            through verified inquiry workflows.
          </p>
        </div>
      </div>
    </footer>
  );
}
