import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Suspense } from "react";
import AuthNav from "@/components/auth-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mission X | Student Accommodation in Kolkata",
    template: "%s | Mission X",
  },
  description:
    "Discover student-focused PG accommodation, flats and residential mess stays in Kolkata. Compare real listing details and understand costs clearly.",
  applicationName: "Mission X",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-screen flex-col bg-cream text-ink">
        <Suspense fallback={<div className="h-[76px] border-b border-line/80" aria-hidden="true" />}>
          <AuthNav />
        </Suspense>
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
