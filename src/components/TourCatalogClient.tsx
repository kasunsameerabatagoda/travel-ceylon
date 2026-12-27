"use client";

import { useMemo, useState } from "react";
import { TOUR_CATEGORY_LABELS, type Tour, type TourCategory } from "@/data/tours";
import { TourCard } from "./TourCard";

export function TourCatalogClient({
  tours,
  initialCategory = "all",
}: {
  tours: Tour[];
  initialCategory?: string;
}) {
  const [category, setCategory] = useState<string>(initialCategory);
  const [audience, setAudience] = useState<"all" | "foreign" | "local">("all");

  const filtered = useMemo(() => {
    return tours.filter((t) => {
      if (category !== "all" && t.category !== category) return false;
      if (audience === "local" && t.audience === "foreign") return false;
      if (audience === "foreign" && t.audience === "local") return false;
      return true;
    });
  }, [tours, category, audience]);

  const categories: Array<{ value: string; label: string }> = [
    { value: "all", label: "All Packages" },
    ...(Object.keys(TOUR_CATEGORY_LABELS) as TourCategory[]).map((key) => ({
      value: key,
      label: TOUR_CATEGORY_LABELS[key],
    })),
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-2xl border border-border-warm bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {categories.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategory(cat.value)}
              aria-pressed={category === cat.value}
              className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition cursor-pointer sm:text-sm ${
                category === cat.value
                  ? "bg-ocean text-white shadow-xs"
                  : "bg-sand-deep text-ink-muted hover:text-ocean"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div
          className="inline-flex shrink-0 rounded-full border border-border-warm bg-sand p-0.5 text-xs font-semibold"
          role="group"
          aria-label="Filter by traveler type"
        >
          {[
            { value: "all", label: "All" },
            { value: "foreign", label: "Foreign" },
            { value: "local", label: "Local LKR" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setAudience(opt.value as "all" | "foreign" | "local")}
              aria-pressed={audience === opt.value}
              className={`rounded-full px-3.5 py-2 transition cursor-pointer ${
                audience === opt.value
                  ? "bg-tea text-white"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-xs font-medium text-ink-muted">
        Showing {filtered.length} {filtered.length === 1 ? "package" : "packages"}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border-warm bg-white p-12 text-center">
          <p className="font-display text-xl font-semibold text-ink">
            No matching tour packages
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Reset the filters or submit a custom inquiry — we design any Sri Lanka route!
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setAudience("all");
            }}
            className="mt-5 min-h-[42px] rounded-full bg-ocean px-6 text-sm font-semibold text-white cursor-pointer"
          >
            Show All Tours
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tour) => (
            <TourCard key={tour.slug} tour={tour} />
          ))}
        </div>
      )}
    </div>
  );
}
