import type { Metadata } from "next";
import { DESTINATIONS } from "@/data/destinations";
import { siteConfig } from "@/lib/site-config";
import { DestinationCard } from "@/components/DestinationCard";

export const metadata: Metadata = {
  title: `Sri Lanka Destinations Travel Guide | ${siteConfig.brandName}`,
  description:
    "Explore Sri Lanka's top destinations: Sigiriya, Ella, Kandy, Mirissa, Yala National Park, Galle Fort, Nuwara Eliya, and Trincomalee.",
  alternates: { canonical: "/destinations" },
};

export default function DestinationsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-cinnamon">
          Island Guide
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-5xl">
          Sri Lanka Destinations
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          From misty emerald tea peaks to ancient rock fortresses and golden coastal bays, discover the best places to add to your Sri Lankan itinerary.
        </p>
      </header>

      <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {DESTINATIONS.map((dest) => (
          <DestinationCard key={dest.slug} destination={dest} />
        ))}
      </div>
    </div>
  );
}
