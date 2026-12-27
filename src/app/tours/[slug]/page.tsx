import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Sun,
  X,
} from "lucide-react";
import { getTourBySlug, TOURS, TOUR_CATEGORY_LABELS } from "@/data/tours";
import { getDestinationBySlug } from "@/data/destinations";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/communication";
import { PriceTag } from "@/components/PriceTag";
import { TourCard } from "@/components/TourCard";
import { JsonLd } from "@/components/JsonLd";

export function generateStaticParams() {
  return TOURS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tour = getTourBySlug(slug);
  if (!tour) return { title: "Tour Not Found" };

  return {
    title: tour.seoTitle,
    description: tour.seoDescription,
    alternates: { canonical: `/tours/${tour.slug}` },
    openGraph: {
      title: tour.seoTitle,
      description: tour.seoDescription,
      url: `${siteConfig.siteUrl}/tours/${tour.slug}`,
      images: [{ url: tour.image, alt: tour.imageAlt }],
    },
  };
}

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tour = getTourBySlug(slug);
  if (!tour) notFound();

  const related = TOURS.filter((t) => t.slug !== tour.slug).slice(0, 3);
  const waHref = buildWhatsAppUrl(
    siteConfig.contact.whatsappNumber,
    `Ayubowan! I'm interested in "${tour.title}" (${tour.days} days). Could you share availability and a quote?`
  );

  const tripJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    image: `${siteConfig.siteUrl}${tour.image}`,
    touristType: tour.audience === "local" ? "Domestic Travelers" : "International & Domestic Travelers",
    provider: {
      "@type": "TravelAgency",
      name: siteConfig.brandName,
      url: siteConfig.siteUrl,
    },
    offers: {
      "@type": "Offer",
      price: tour.priceUsd,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${siteConfig.siteUrl}/inquire?tour=${tour.slug}`,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.siteUrl },
      { "@type": "ListItem", position: 2, name: "Tours", item: `${siteConfig.siteUrl}/tours` },
      {
        "@type": "ListItem",
        position: 3,
        name: tour.title,
        item: `${siteConfig.siteUrl}/tours/${tour.slug}`,
      },
    ],
  };

  return (
    <>
      <JsonLd data={tripJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Link
          href="/tours"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ocean hover:text-cinnamon"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to all tour packages
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-3 lg:items-start">
          {/* MAIN COLUMN */}
          <div className="lg:col-span-2">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-border-warm bg-sand-deep">
              <Image
                src={tour.image}
                alt={tour.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-ocean shadow-xs">
                {TOUR_CATEGORY_LABELS[tour.category]}
              </span>
            </div>

            <h1 className="mt-6 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
              {tour.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-3 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 border border-border-warm">
                <Clock className="h-4 w-4 text-cinnamon" aria-hidden="true" />
                {tour.days} Days / {tour.nights} Nights
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 border border-border-warm">
                <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />
                Best: {tour.bestSeason}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 border border-border-warm">
                <MapPin className="h-4 w-4 text-ocean" aria-hidden="true" />
                {tour.difficulty} Pace
              </span>
            </div>

            <p className="mt-6 text-base leading-relaxed text-ink">
              {tour.summary}
            </p>

            {/* Destinations visited */}
            <div className="mt-6 flex flex-wrap gap-2">
              {tour.destinations.map((destSlug) => {
                const dest = getDestinationBySlug(destSlug);
                if (!dest) return null;
                return (
                  <Link
                    key={destSlug}
                    href={`/destinations/${destSlug}`}
                    className="rounded-full bg-sand-deep px-3.5 py-1.5 text-xs font-semibold text-ocean hover:bg-ocean hover:text-white transition"
                  >
                    {dest.name}
                  </Link>
                );
              })}
            </div>

            {/* Highlights */}
            <section className="mt-10 rounded-2xl border border-border-warm bg-white p-6">
              <h2 className="font-display text-2xl font-semibold text-ink">
                Tour Highlights
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {tour.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-ink">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-tea-light text-tea">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Day-by-Day Itinerary */}
            <section className="mt-10">
              <h2 className="font-display text-2xl font-semibold text-ink">
                Day-by-Day Itinerary
              </h2>
              <ol className="mt-5 space-y-4">
                {tour.itinerary.map((step) => (
                  <li
                    key={step.day}
                    className="flex gap-4 rounded-2xl border border-border-warm bg-white p-5"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean text-xs font-bold text-white">
                      D{step.day}
                    </span>
                    <div>
                      <h3 className="font-semibold text-ink">{step.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Inclusions / Exclusions */}
            <section className="mt-10 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-border-warm bg-white p-6">
                <h2 className="font-display text-xl font-semibold text-tea">
                  What&apos;s Included
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-ink">
                  {tour.includes.map((inc) => (
                    <li key={inc} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-tea" aria-hidden="true" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-border-warm bg-white p-6">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Not Included
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
                  {tour.excludes.map((exc) => (
                    <li key={exc} className="flex items-start gap-2">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-cinnamon" aria-hidden="true" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* STICKY INQUIRY SIDEBAR */}
          <aside className="lg:sticky lg:top-24">
            <div className="rounded-3xl border border-border-warm bg-white p-6 shadow-md">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-cinnamon">
                {tour.audience === "local" ? "Special LKR Package" : "Tailor-Made Rate"}
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <PriceTag
                  priceUsd={tour.priceUsd}
                  priceLkr={tour.priceLkr}
                  className="font-display text-4xl font-semibold text-ocean"
                />
                <span className="text-sm text-ink-muted">{tour.priceUnit}</span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                No online prepayment needed. Final quote tailored to your dates, group size, and hotel tier.
              </p>

              <div className="mt-6 space-y-3">
                <Link
                  href={`/inquire?tour=${tour.slug}${tour.audience === "local" ? "&type=local" : ""}`}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-cinnamon px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-cinnamon-dark"
                >
                  <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                  Inquire About This Tour
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-tea px-6 text-sm font-semibold text-white transition hover:bg-tea/90"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Ask on WhatsApp
                </a>
              </div>

              <dl className="mt-6 space-y-2.5 border-t border-border-warm pt-5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Duration</dt>
                  <dd className="font-semibold text-ink">{tour.days} Days / {tour.nights} Nights</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Response Time</dt>
                  <dd className="font-semibold text-ink">Under 2 Hours</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Currencies</dt>
                  <dd className="font-semibold text-ink">USD ($) / LKR (Rs.)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Flexibility</dt>
                  <dd className="font-semibold text-tea">100% Customizable</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>

        {/* RELATED TOURS */}
        <section className="mt-16 border-t border-border-warm pt-12">
          <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            You May Also Like
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {related.map((t) => (
              <TourCard key={t.slug} tour={t} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
