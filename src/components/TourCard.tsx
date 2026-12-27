import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { TOUR_CATEGORY_LABELS, type Tour } from "@/data/tours";
import { PriceTag } from "./PriceTag";

export function TourCard({ tour }: { tour: Tour }) {
  return (
    <article className="travel-card group flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-white shadow-xs">
      <Link href={`/tours/${tour.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-sand-deep">
        <Image
          src={tour.image}
          alt={tour.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ocean shadow-xs backdrop-blur-xs">
            {TOUR_CATEGORY_LABELS[tour.category]}
          </span>
          {tour.audience === "local" && (
            <span className="rounded-full bg-tea px-3 py-1 text-xs font-semibold text-white shadow-xs">
              Local Deal
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-4 text-xs font-medium text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-cinnamon" aria-hidden="true" />
            {tour.days} Days / {tour.nights} Nights
          </span>
          <span className="inline-flex items-center gap-1 capitalize">
            <MapPin className="h-3.5 w-3.5 text-ocean" aria-hidden="true" />
            {tour.destinations.length} Stops
          </span>
        </div>

        <h3 className="mt-2.5 font-display text-xl font-semibold leading-snug text-ink">
          <Link href={`/tours/${tour.slug}`} className="hover:text-ocean transition">
            {tour.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
          {tour.summary}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border-warm/80 pt-4 mt-5">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              From
            </span>
            <PriceTag
              priceUsd={tour.priceUsd}
              priceLkr={tour.priceLkr}
              className="text-lg font-bold text-ocean"
            />
            <span className="ml-1 text-xs text-ink-muted">{tour.priceUnit}</span>
          </div>

          <Link
            href={`/tours/${tour.slug}`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-sand-deep px-4 text-xs font-semibold text-ocean transition hover:bg-ocean hover:text-white"
          >
            Details
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
