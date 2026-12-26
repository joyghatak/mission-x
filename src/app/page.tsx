import Link from "next/link";
import {
  ArrowRightIcon,
  BedIcon,
  BuildingIcon,
  HomeIcon,
  LockIcon,
  ShieldCheckIcon,
} from "@/components/ui/icons";
import { Badge } from "@/components/ui/primitives";
import { SearchBar } from "@/components/marketplace/search-bar";

const CATEGORIES = [
  {
    key: "pg",
    title: "PG Accommodation",
    description:
      "Structured paying-guest accommodation with clearly listed facilities, house guidelines, and meal options where offered.",
    href: "/search?category=pg",
    icon: BedIcon,
  },
  {
    key: "flat",
    title: "Student Flats",
    description:
      "Shared or independent apartments with transparent rent, availability, and deposit information.",
    href: "/search?category=flat",
    icon: BuildingIcon,
  },
  {
    key: "residential_mess",
    title: "Residential Mess",
    description:
      "Basic student accommodation. Food, furniture, internet, and utilities are not automatically included.",
    href: "/search?category=residential_mess",
    icon: HomeIcon,
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Search near your campus",
    body: "Explore student accommodation by location and accommodation category.",
  },
  {
    step: "02",
    title: "Compare rent and charges",
    body: "Review available accommodation, rental terms, facilities, and additional charges.",
  },
  {
    step: "03",
    title: "Send an inquiry",
    body: "Use the protected Mission X inquiry workflow to contact accommodation owners.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-16 pb-6">
      <section className="border-b border-border bg-surface">
        <div className="container-page py-12 sm:py-16 lg:py-20">
          <div className="max-w-3xl space-y-6">
            <Badge tone="brand">
              Student Accommodation Marketplace
            </Badge>

            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-5xl sm:leading-[1.1]">
              Find transparent student accommodation across Kolkata.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              Discover PG accommodation, student flats, and basic residential
              mess stays through Mission X, a student-focused accommodation
              discovery platform.
            </p>

            <div className="pt-2">
              <SearchBar variant="hero" showQuickHubs={false} />
            </div>
          </div>
        </div>
      </section>

      <section className="container-page space-y-6">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
            Browse by accommodation type
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Explore different types of student accommodation.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;

            return (
              <Link
                key={cat.key}
                href={cat.href}
                className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-6 shadow-card transition-all hover:border-brand-border hover:shadow-card-hover"
              >
                <div className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand">
                    <Icon className="h-5 w-5" />
                  </div>

                  <h3 className="font-display text-lg font-semibold text-ink transition-colors group-hover:text-brand">
                    {cat.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {cat.description}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
                  Explore {cat.title}
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-page">
        <div className="space-y-8 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              How Mission X works
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Structured accommodation discovery with transparent information
              and privacy-conscious communication.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="space-y-2">
                <span className="inline-block font-display text-xs font-bold tracking-wider text-brand">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
            <div className="flex gap-3">
              <LockIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Protected private details
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                  Public listings show only permitted location information.
                  Exact addresses and owner contact details remain protected.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <ShieldCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Protected inquiry workflow
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                  Authentication and backend eligibility checks protect
                  accommodation inquiries.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}