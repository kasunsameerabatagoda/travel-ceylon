import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TOURS } from "@/data/tours";
import { siteConfig } from "@/lib/site-config";
import { TourCatalogClient } from "@/components/TourCatalogClient";

export const metadata: Metadata = {
  title: `Sri Lanka Tour Packages & Custom Itineraries | ${siteConfig.brandName}`,
  description:
    "Browse private Sri Lanka tour packages, cultural circuits, hill-country train trips, Yala safaris, honeymoons, and local LKR weekend getaways.",
  alternates: { canonical: "/tours" },
};

export default async function ToursPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-cinnamon">
          Curated Itineraries
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-5xl">
          Sri Lanka Tour Packages
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          Choose a starting route below or customize every hotel, pickup point, and pace to fit your trip. Available for foreign visitors (USD) and local Sri Lankan travelers (LKR).
        </p>
      </header>

      <div className="mt-8">
        <TourCatalogClient tours={TOURS} initialCategory={category || "all"} />
      </div>

      <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-3xl border border-border-warm bg-ocean p-7 text-white sm:flex-row sm:items-center sm:p-9">
        <div>
          <h2 className="font-display text-2xl font-semibold">
            Want a completely custom route?
          </h2>
          <p className="mt-1 text-sm text-white/80">
            Tell us your dates, budget, and favorite stops — we&apos;ll craft a personalized Sri Lanka quote.
          </p>
        </div>
        <Link
          href="/inquire"
          className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-full bg-cinnamon px-6 text-sm font-semibold text-white transition hover:bg-cinnamon-dark"
        >
          Request Custom Trip
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
