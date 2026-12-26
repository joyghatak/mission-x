import type { Metadata } from "next";
import { Instrument_Sans, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import AuthNav from "@/components/auth-nav";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mission X - Student Accommodation in Kolkata",
    template: "%s | Mission X",
  },
  description:
    "Discover PG accommodation, student flats, and residential mess stays near UEM Kolkata, New Town, and Salt Lake.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${instrumentSans.variable}`}
    >
      <body className="flex min-h-dvh flex-col bg-canvas text-ink antialiased">
        <Suspense fallback={<div className="h-16" aria-hidden="true" />}>
          <AuthNav />
        </Suspense>

        <main className="flex-1">{children}</main>

        <SiteFooter />
      </body>
    </html>
  );
}