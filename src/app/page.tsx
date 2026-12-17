
"use client";

import { useState } from "react";

const campusAreas = [
  { name: "UEM Kolkata", detail: "Start with your university", icon: "🎓" },
  { name: "New Town", detail: "Explore nearby accommodation", icon: "🏙️" },
  { name: "Salt Lake", detail: "Discover another student hub", icon: "📍" },
];

const benefits = [
  {
    number: "01",
    title: "Know the complete cost",
    description:
      "Understand rent, deposits and additional charges before making a decision.",
  },
  {
    number: "02",
    title: "Find the right room",
    description:
      "Explore PGs, flats and shared accommodation designed around student needs.",
  },
  {
    number: "03",
    title: "Make informed choices",
    description:
      "Compare accommodation details and make your next move with more confidence.",
  },
];

export default function Home() {
  const [location, setLocation] = useState("UEM Kolkata");
  const [propertyType, setPropertyType] = useState("Any accommodation");
  const [budget, setBudget] = useState("Any budget");
  const [notice, setNotice] = useState("");

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(
      "Your preferences are selected. Live property search will be connected in the next development step."
    );
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f8f9f5] text-[#173b32]">
      {/* Navigation */}
      <header className="relative z-10 border-b border-[#173b32]/10 bg-[#f8f9f5]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <a href="#" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#173b32] text-lg font-bold text-[#d8f28b]">
              M
            </span>
            <span className="text-xl font-bold tracking-tight">
              Mission<span className="text-[#82a94d]"> X</span>
            </span>
          </a>

          <nav className="hidden items-center gap-9 text-sm font-medium text-[#53665e] md:flex">
            <a href="#explore" className="transition hover:text-[#82a94d]">
              Explore
            </a>
            <a href="#how-it-works" className="transition hover:text-[#82a94d]">
              How it works
            </a>
            <a href="#owners" className="transition hover:text-[#82a94d]">
              For property owners
            </a>
          </nav>

          <a
            href="#owners"
            className="rounded-full bg-[#173b32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#28594a]"
          >
            List your property <span className="ml-1">↗</span>
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:pb-28 lg:pt-24">
        <div className="relative z-10">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#a9c584]/50 bg-[#eef4e4] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#527044]">
            <span className="h-2 w-2 rounded-full bg-[#82a94d]" />
            Accommodation, centred around students
          </div>

          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-[70px]">
            Find a place to stay.
            <span className="mt-2 block text-[#82a94d]">
              Make room for life.
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-[#64746c] sm:text-lg">
            Finding student accommodation shouldn&apos;t be complicated.
            Discover PGs, flats and shared spaces around the places
            that matter to you.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-5 text-sm text-[#52645b]">
            <span className="flex items-center gap-2">
              <span className="text-lg text-[#82a94d]">✓</span>
              Student-focused discovery
            </span>
            <span className="flex items-center gap-2">
              <span className="text-lg text-[#82a94d]">✓</span>
              Clear accommodation costs
            </span>
          </div>
        </div>

        {/* Decorative accommodation illustration */}
        <div className="relative mx-auto w-full max-w-[540px]">
          <div className="absolute -right-8 -top-10 h-48 w-48 rounded-full bg-[#e3edc8] blur-3xl" />
          <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-[#dcebe2] blur-3xl" />

          <div className="relative overflow-hidden rounded-[32px] bg-[#dfe9d4] p-5 sm:p-8">
            <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full border-[35px] border-white/30" />

            <div className="relative rounded-3xl bg-[#f8f9f5] p-5 shadow-xl sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.15em] text-[#839087]">
                    Your next chapter
                  </p>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight">
                    Starts here.
                  </h2>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf1dd] text-2xl">
                  🏡
                </span>
              </div>

              <div className="mt-7 rounded-2xl bg-[#173b32] p-5 text-white sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/70">Discover your area</span>
                  <span className="text-xl">⌖</span>
                </div>
                <p className="mt-5 text-2xl font-semibold">Closer to campus.</p>
                <p className="mt-2 text-sm leading-6 text-white/65">
                  A better starting point for finding your student home.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {["PGs", "Flats", "Shared rooms"].map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/20 px-3 py-2 text-xs text-white/90"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#edf2e7] p-4">
                  <span className="text-xl">📍</span>
                  <p className="mt-3 text-sm font-semibold">Near campus</p>
                  <p className="mt-1 text-xs text-[#718078]">Explore local areas</p>
                </div>
                <div className="rounded-2xl bg-[#f4eee2] p-4">
                  <span className="text-xl">₹</span>
                  <p className="mt-3 text-sm font-semibold">Know your costs</p>
                  <p className="mt-1 text-xs text-[#718078]">Compare rent details</p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-4 -right-2 rounded-2xl bg-[#d8f28b] px-5 py-3 text-sm font-bold shadow-lg sm:-right-4">
              Your space. Your choice.
            </div>
          </div>
        </div>
      </section>

      {/* Search */}
      <section id="explore" className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
        <div className="rounded-[28px] border border-[#e2e8de] bg-white p-6 shadow-[0_18px_55px_rgba(23,59,50,0.07)] sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#82a94d]">
              Start exploring
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Where would you like to stay?
            </h2>
          </div>

          <form
            onSubmit={handleSearch}
            className="grid gap-4 md:grid-cols-[1.2fr_1fr_1fr_auto]"
          >
            <label className="rounded-2xl border border-[#e5e9e2] bg-[#fafbf8] px-4 py-3">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#87938c]">
                Location
              </span>
              <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="mt-2 w-full bg-transparent text-sm font-semibold outline-none"
              >
                <option>UEM Kolkata</option>
                <option>New Town</option>
                <option>Salt Lake</option>
              </select>
            </label>

            <label className="rounded-2xl border border-[#e5e9e2] bg-[#fafbf8] px-4 py-3">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#87938c]">
                Accommodation
              </span>
              <select
                value={propertyType}
                onChange={(event) => setPropertyType(event.target.value)}
                className="mt-2 w-full bg-transparent text-sm font-semibold outline-none"
              >
                <option>Any accommodation</option>
                <option>PG</option>
                <option>Flat</option>
                <option>Shared room</option>
              </select>
            </label>

            <label className="rounded-2xl border border-[#e5e9e2] bg-[#fafbf8] px-4 py-3">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#87938c]">
                Monthly budget
              </span>
              <select
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                className="mt-2 w-full bg-transparent text-sm font-semibold outline-none"
              >
                <option>Any budget</option>
                <option>Under ₹6,000</option>
                <option>₹6,000 – ₹8,000</option>
                <option>₹8,000 – ₹12,000</option>
                <option>Above ₹12,000</option>
              </select>
            </label>

            <button
              type="submit"
              className="rounded-2xl bg-[#173b32] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#28594a] md:self-stretch"
            >
              Search stays <span className="ml-2">→</span>
            </button>
          </form>

          {notice && (
            <p
              role="status"
              className="mt-4 rounded-xl bg-[#eef4e4] px-4 py-3 text-sm leading-6 text-[#527044]"
            >
              {notice}
            </p>
          )}
        </div>
      </section>

      {/* Areas */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#82a94d]">
              Explore by location
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Start near what matters.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-[#718078]">
            Begin with the student communities and neighbourhoods around
            Kolkata&apos;s academic hubs.
          </p>
        </div>

        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {campusAreas.map((area) => (
            <button
              key={area.name}
              type="button"
              onClick={() => {
                setLocation(area.name);
                document.getElementById("explore")?.scrollIntoView({
                  behavior: "smooth",
                });
                setNotice("");
              }}
              className="group flex items-center justify-between rounded-3xl border border-[#e4e9df] bg-white p-6 text-left transition hover:-translate-y-1 hover:border-[#b3ca90] hover:shadow-lg"
            >
              <div>
                <span className="text-3xl">{area.icon}</span>
                <h3 className="mt-5 text-xl font-semibold">{area.name}</h3>
                <p className="mt-2 text-sm text-[#7a8980]">{area.detail}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#edf2e7] text-lg transition group-hover:bg-[#d8f28b]">
                ↗
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section id="how-it-works" className="bg-[#edf2e7]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#82a94d]">
              A better way to search
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Accommodation discovery, made more thoughtful.
            </h2>
          </div>

          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {benefits.map((benefit) => (
              <article key={benefit.number} className="border-t border-[#cbd7c4] pt-6">
                <span className="text-sm font-bold text-[#82a94d]">
                  {benefit.number}
                </span>
                <h3 className="mt-5 text-xl font-semibold">{benefit.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#68796f]">
                  {benefit.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Owners */}
      <section id="owners" className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-8 rounded-[30px] bg-[#173b32] p-8 text-white sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d8f28b]">
              For property owners
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Have a space for students?
              <span className="block text-[#d8f28b]">
                Let them discover it.
              </span>
            </h2>
            <p className="mt-5 text-sm leading-7 text-white/65">
              Bring your PG or rental accommodation to a marketplace
              built around student needs.
            </p>
          </div>

          <a
            href="mailto:hello@missionx.example"
            className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#d8f28b] px-7 py-4 text-sm font-bold text-[#173b32] transition hover:bg-white"
          >
            Become a listing owner <span>↗</span>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e2e8de]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-[#78877e] sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <p className="font-semibold text-[#173b32]">
            Mission X <span className="font-normal text-[#78877e]">— Find your place.</span>
          </p>
<div className="flex flex-col gap-1 sm:items-end">
  <p>Built with students in mind. © 2026 Mission X.</p>
  <p className="text-xs">
    Designed & developed by{" "}
    <a
      href="https://github.com/joyghatak"
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-[#173b32] hover:underline"
    >
      Joy Ghatak
    </a>
  </p>
</div>        </div>
      </footer>
    </main>
  );
}
