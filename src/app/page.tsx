import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { PropertyCard } from "@/components/marketplace/property-card";
import { getPublicStays } from "@/lib/marketplace/public-stays";

const accommodationTypes = [
  {
    number: "01",
    title: "PG accommodation",
    copy: "A room with the essentials, clear house information and meal options where offered.",
    href: "/search?category=pg",
    tint: "bg-[#e8efe2]",
    accent: "text-[#3d704d]",
  },
  {
    number: "02",
    title: "Student flats",
    copy: "Shared or independent spaces with rent and occupancy details laid out clearly.",
    href: "/search?category=flat",
    tint: "bg-[#f0e9dc]",
    accent: "text-[#936745]",
  },
  {
    number: "03",
    title: "Residential mess",
    copy: "Basic residential accommodation. Food and other services are listed only when provided.",
    href: "/search?category=residential_mess",
    tint: "bg-[#e6ecee]",
    accent: "text-[#55747b]",
  },
];

async function FeaturedStays() {
  const { stays, error } = await getPublicStays({ limit: 3 });

  if (error) {
    return (
      <div className="rounded-[24px] border border-line bg-paper px-6 py-12 text-center">
        <p className="text-base font-semibold text-ink">Stays are temporarily unavailable</p>
        <p className="mt-2 text-sm text-muted">Please try again in a little while.</p>
      </div>
    );
  }

  if (stays.length === 0) {
    return (
      <div className="rounded-[24px] border border-dashed border-[#cdd8ca] bg-paper/75 px-6 py-12 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf2e7] text-xl text-forest" aria-hidden="true">⌂</span>
        <h3 className="mt-4 text-base font-bold text-ink">New stays will appear here</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
          Published accommodation is shown here once its listing details and approved photographs are available.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-5">
          <Link href="/search" className="inline-flex items-center text-sm font-bold text-moss hover:text-forest">
            Browse live listings <span className="ml-2" aria-hidden="true">↗</span>
          </Link>
          <Link href="/pilot" className="inline-flex items-center text-sm font-bold text-forest hover:text-moss">
            Try the friends pilot catalogue <span className="ml-2" aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {stays.map((stay) => <PropertyCard key={stay.id} stay={stay} />)}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="overflow-hidden">
      <section className="relative">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:grid-cols-[0.94fr_1.06fr] lg:gap-14 lg:px-10 lg:pb-24 lg:pt-20">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d7e3cf] bg-[#edf3e7] px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest">
              <span className="h-1.5 w-1.5 rounded-full bg-moss" />
              Kolkata · student-first stays
            </div>

            <h1 className="mt-7 max-w-[650px] text-[clamp(2.9rem,6.2vw,5.6rem)] font-semibold leading-[0.99] tracking-[-0.075em] text-forest">
              Find your place.
              <span className="mt-2 block font-medium italic text-moss">Make it your own.</span>
            </h1>

            <p className="mt-7 max-w-[510px] text-[15px] leading-8 text-muted sm:text-[17px]">
              A new city feels easier when you have the right place to come home to.
              Discover PGs, student flats and residential mess accommodation across Kolkata.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/search" className="inline-flex h-12 items-center rounded-full bg-forest px-6 text-sm font-bold text-white shadow-[0_8px_24px_rgba(23,59,50,0.18)] transition hover:-translate-y-0.5 hover:bg-forest-deep">
                Explore stays <span className="ml-3 text-citrus" aria-hidden="true">↗</span>
              </Link>
              <Link href="#how-it-works" className="inline-flex h-12 items-center rounded-full border border-line bg-paper px-6 text-sm font-bold text-forest transition hover:border-moss/40 hover:bg-white">
                How it works
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-6 text-xs font-semibold text-muted">
              <span className="inline-flex items-center gap-2"><span className="text-moss">✓</span> Clearer rent details</span>
              <span className="inline-flex items-center gap-2"><span className="text-moss">✓</span> Student-focused discovery</span>
              <span className="inline-flex items-center gap-2"><span className="text-moss">✓</span> Privacy-conscious listings</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[650px] lg:ml-auto">
            <div className="absolute -left-10 top-12 h-44 w-44 rounded-full bg-[#e1ebd4] blur-3xl" />
            <div className="absolute -bottom-8 right-5 h-48 w-48 rounded-full bg-[#e9e2d1] blur-3xl" />
            <div className="relative aspect-[1.17/1] overflow-hidden rounded-[32px] bg-[#e1e8dc] shadow-[0_24px_70px_rgba(23,59,50,0.13)] sm:rounded-[40px]">
              <Image
                src="/images/student-room-hero.svg"
                alt="An original illustration of a welcoming shared student room with two beds, a study desk and a bright window."
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#102c25]/75 via-[#102c25]/20 to-transparent p-6 pt-28 sm:p-8 sm:pt-36">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-citrus">A space to settle in</p>
                <p className="mt-2 max-w-sm text-2xl font-semibold leading-tight tracking-[-0.04em] text-white sm:text-3xl">
                  Room for your next chapter.
                </p>
              </div>
            </div>
            <div className="absolute -bottom-5 left-5 rounded-2xl border border-white/80 bg-paper/95 px-4 py-3 shadow-xl backdrop-blur sm:-left-7 sm:px-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted">Made for student life</p>
              <p className="mt-1 text-sm font-bold text-forest">Study. Rest. Find your rhythm.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="search" className="relative z-10 mx-auto -mt-1 max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="rounded-[28px] bg-forest p-5 text-white shadow-[0_20px_55px_rgba(16,44,37,0.2)] sm:p-7 lg:p-8">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-citrus">Start with the basics</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] sm:text-[28px]">Where would you like to stay?</h2>
            </div>
            <p className="text-xs text-white/60">Search published accommodation in Kolkata.</p>
          </div>

          <form action="/search" method="get" className="grid gap-3 rounded-2xl bg-white p-2 sm:grid-cols-[1fr_220px_auto]">
            <label className="flex min-h-12 flex-col justify-center px-3">
              <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">Area or landmark</span>
              <input name="q" type="search" placeholder="Try New Town or Salt Lake" className="mt-1 w-full bg-transparent text-sm font-semibold text-ink outline-none placeholder:font-normal placeholder:text-[#9aa49d]" />
            </label>
            <label className="flex min-h-12 flex-col justify-center border-t border-line px-3 pt-2 sm:border-l sm:border-t-0 sm:pt-0">
              <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">Stay type</span>
              <select name="category" defaultValue="all" className="mt-1 w-full bg-transparent text-sm font-semibold text-ink outline-none">
                <option value="all">All accommodation</option>
                <option value="pg">PG accommodation</option>
                <option value="flat">Student flats</option>
                <option value="residential_mess">Residential mess</option>
              </select>
            </label>
            <button type="submit" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-citrus px-7 text-sm font-extrabold text-forest transition hover:bg-white">
              Search stays <span aria-hidden="true">↗</span>
            </button>
          </form>
        </div>
      </section>

      <section id="accommodation-types" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Find your kind of stay</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest sm:text-4xl">Different needs. Different spaces.</h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-muted">Explore the accommodation type that fits your routine, budget and way of living.</p>
        </div>

        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {accommodationTypes.map((type) => (
            <Link key={type.number} href={type.href} className="group rounded-[26px] border border-line bg-paper p-6 transition duration-300 hover:-translate-y-1 hover:border-moss/40 hover:shadow-[0_18px_40px_rgba(23,59,50,0.08)] sm:p-7">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${type.tint} ${type.accent}`}>
                <span className="text-sm font-black">{type.number}</span>
              </div>
              <h3 className="mt-7 text-xl font-bold tracking-[-0.035em] text-forest">{type.title}</h3>
              <p className="mt-3 min-h-[72px] text-sm leading-7 text-muted">{type.copy}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold text-moss">
                Explore this stay <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#eef1e9] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">Real accommodation listings</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-forest sm:text-4xl">Places worth a closer look.</h2>
              <p className="mt-3 text-sm leading-7 text-muted">Only published listings and approved property photographs appear here.</p>
            </div>
            <Link href="/search" className="inline-flex items-center gap-2 text-sm font-extrabold text-forest hover:text-moss">
              View all stays <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="mt-9">
            <Suspense fallback={<div className="rounded-[24px] border border-line bg-paper p-10 text-center text-sm text-muted">Loading available stays…</div>}>
              <FeaturedStays />
            </Suspense>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr]">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-moss">A little more clarity</p>
            <h2 className="mt-3 max-w-md text-3xl font-semibold leading-tight tracking-[-0.055em] text-forest sm:text-4xl">The details matter when you’re choosing home.</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted">
              Mission X puts the information students need closer to the decision, without making private details public.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-[24px] border border-line bg-paper p-6">
              <span className="text-xs font-black text-moss">01 / COSTS</span>
              <h3 className="mt-7 text-lg font-bold tracking-tight text-forest">Understand the full picture</h3>
              <p className="mt-3 text-sm leading-7 text-muted">Compare rent, rental basis, deposits and additional charges before taking the next step.</p>
            </article>
            <article className="rounded-[24px] border border-line bg-paper p-6">
              <span className="text-xs font-black text-moss">02 / CHOICE</span>
              <h3 className="mt-7 text-lg font-bold tracking-tight text-forest">Choose what fits you</h3>
              <p className="mt-3 text-sm leading-7 text-muted">Explore PGs, flats and residential mess accommodation with their own terms and facilities.</p>
            </article>
            <article id="privacy" className="rounded-[24px] border border-line bg-paper p-6 sm:col-span-2">
              <span className="text-xs font-black text-moss">03 / PRIVACY</span>
              <h3 className="mt-7 text-lg font-bold tracking-tight text-forest">Your privacy comes first</h3>
              <p className="mt-3 max-w-xl text-sm leading-7 text-muted">Public listing pages show permitted area information. Exact addresses and private owner contact details are kept out of public discovery.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-24 lg:px-10">
        <div className="relative overflow-hidden rounded-[30px] bg-forest px-7 py-10 text-white sm:px-12 sm:py-14">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[48px] border-white/[0.06]" />
          <div className="relative max-w-2xl">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-citrus">Your next step starts here</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.055em] sm:text-4xl">Find a place that makes the city feel closer.</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/70">Browse accommodation by type or area, then compare the details that matter to you.</p>
            <Link href="/search" className="mt-7 inline-flex h-12 items-center rounded-full bg-citrus px-6 text-sm font-extrabold text-forest transition hover:bg-white">
              Explore stays <span className="ml-3" aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
