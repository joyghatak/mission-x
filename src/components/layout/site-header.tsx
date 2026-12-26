"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { UserSessionSummary } from "@/types/marketplace";
import { CloseIcon, MenuIcon, UserIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/primitives";

interface SiteHeaderProps {
  session?: UserSessionSummary;
  onSignOut?: () => void;
}

const NAV_LINKS = [
  { href: "/search", label: "Explore Stays" },
  { href: "/search?category=pg", label: "PGs" },
  { href: "/search?category=flat", label: "Flats" },
  { href: "/search?category=residential_mess", label: "Residential Mess" },
  { href: "/demo", label: "UI States & Owner Preview" },
];

export function SiteHeader({
  session = { isAuthenticated: false },
  onSignOut,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-xs">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-ink focus-visible:rounded-md"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-bold tracking-tight text-white">
              MX
            </span>
            <div className="leading-tight">
              <span className="block font-display text-base font-semibold tracking-tight">
                Mission X
              </span>
              <span className="hidden sm:block text-[11px] text-ink-muted">
                Kolkata Student Stays
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-brand-soft text-brand"
                      : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2.5">
          {session.isAuthenticated ? (
            <>
              <Link
                href="/account"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border-strong bg-surface px-3 text-sm font-medium text-ink hover:bg-surface-subtle transition-colors"
              >
                <UserIcon className="h-4 w-4 text-ink-secondary" />
                <span>{session.fullName || "Account"}</span>
              </Link>
              {onSignOut ? (
                <Button variant="ghost" size="sm" onClick={onSignOut}>
                  Sign out
                </Button>
              ) : null}
            </>
          ) : (
            <>
              <Link
                href="/account"
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors"
              >
                Account
              </Link>
              <Link
                href="/auth/sign-in"
                className="inline-flex h-9 items-center rounded-lg border border-border-strong bg-surface px-3.5 text-sm font-medium text-ink hover:bg-surface-subtle transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/auth/sign-up"
                className="inline-flex h-9 items-center rounded-lg bg-brand px-3.5 text-sm font-medium text-white hover:bg-brand-hover transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-ink lg:hidden cursor-pointer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-border bg-surface lg:hidden">
          <nav aria-label="Mobile navigation" className="container-page py-4 space-y-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-subtle"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 border-t border-border pt-3 flex flex-col gap-2">
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-border-strong px-3.5 py-2.5 text-center text-sm font-medium text-ink"
              >
                Account
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/auth/sign-in"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-border-strong px-3.5 py-2.5 text-center text-sm font-medium text-ink"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/sign-up"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-brand px-3.5 py-2.5 text-center text-sm font-medium text-white"
                >
                  Register
                </Link>
              </div>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
