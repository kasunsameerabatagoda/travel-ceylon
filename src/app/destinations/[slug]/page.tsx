import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarCheck, Car, Check, Clock, Lightbulb, Sun } from "lucide-react";
import { DESTINATIONS, getDestinationBySlug } from "@/data/destinations";
import { TOURS } from "@/data/tours";
import { siteConfig } from "@/lib/site-config";
import { TourCard } from "@/components/TourCard";
import { JsonLd } from "@/components/JsonLd";

export function generateStaticParams() {
  return DESTINATIONS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dest = getDestinationBySlug(slug);
  if (!dest) return { title: "Destination Not Found" };

  return {
    title: dest.seoTitle,
    description: dest.seoDescription,
    alternates: { canonical: `/destinations/${dest.slug}` },
    openGraph: {
      title: dest.seoTitle,
      description: dest.seoDescription,
      url: `${siteConfig.siteUrl}/destinations/${dest.slug}`,
      images: [{ url: dest.image, alt: dest.imageAlt }],
    },
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dest = getDestinationBySlug(slug);
  if (!dest) notFound();

  const matchingTours = TOURS.filter((t) => t.destinations.includes(dest.slug));

  const destJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: `${dest.name}, Sri Lanka`,
    description: dest.description,
    image: `${siteConfig.siteUrl}${dest.image}`,
    url: `${siteConfig.siteUrl}/destinations/${dest.slug}`,
    containedInPlace: {
      "@type": "Country",
      name: "Sri Lanka",
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.siteUrl },
      { "@type": "ListItem", position: 2, name: "Destinations", item: `${siteConfig.siteUrl}/destinations` },
      {
        "@type": "ListItem",
        position: 3,
        name: dest.name,
        item: `${siteConfig.siteUrl}/destinations/${dest.slug}`,
      },
    ],
  };

  return (
    <>
      <JsonLd data={destJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Link
          href="/destinations"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ocean hover:text-cinnamon"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Sri Lanka destinations
        </Link>

        <div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-3xl border border-border-warm bg-ocean sm:aspect-[21/9]">
          <Image
            src={dest.image}
            alt={dest.imageAlt}
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-10">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-amber-200">
              {dest.region}
            </span>
            <h1 className="mt-1 font-display text-3xl font-semibold sm:text-5xl">
              {dest.name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-white/90 sm:text-base">
              {dest.tagline}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-border-warm bg-white p-5">
            <Sun className="h-5 w-5 text-amber-500" aria-hidden="true" />
            <p className="mt-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Best Time to Visit</p>
            <p className="mt-1 text-sm font-semibold text-ink">{dest.bestSeason}</p>
          </div>
          <div className="rounded-2xl border border-border-warm bg-white p-5">
            <Clock className="h-5 w-5 text-cinnamon" aria-hidden="true" />
            <p className="mt-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Recommended Stay</p>
            <p className="mt-1 text-sm font-semibold text-ink">{dest.idealStay}</p>
          </div>
          <div className="rounded-2xl border border-border-warm bg-white p-5 sm:col-span-2 lg:col-span-1">
            <Car className="h-5 w-5 text-ocean" aria-hidden="true" />
            <p className="mt-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Getting There</p>
            <p className="mt-1 text-sm text-ink">{dest.gettingThere}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <p className="text-base leading-relaxed text-ink">{dest.description}</p>

            <section className="rounded-2xl border border-border-warm bg-white p-6">
              <h2 className="font-display text-2xl font-semibold text-ink">
                Top Things to Do in {dest.name}
              </h2>
              <ul className="mt-4 space-y-3">
                {dest.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-tea-light text-tea">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-cinnamon" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-ink">Local Insider Tip</h3>
                <p className="mt-1 text-sm text-ink-muted">{dest.localTips}</p>
              </div>
            </div>
          </div>

          <aside>
            <div className="rounded-3xl bg-ocean p-6 text-white shadow-md">
              <h2 className="font-display text-2xl font-semibold">
                Add {dest.name} to your trip
              </h2>
              <p className="mt-2 text-sm text-white/80">
                Tell us your travel dates and we&apos;ll include {dest.name} in a custom itinerary with private transport and hand-picked stays.
              </p>
              <Link
                href={`/inquire?destination=${encodeURIComponent(dest.name)}`}
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-cinnamon px-6 text-sm font-semibold text-white transition hover:bg-cinnamon-dark"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                Inquire for {dest.name}
              </Link>
            </div>
          </aside>
        </div>

        {matchingTours.length > 0 && (
          <section className="mt-14 border-t border-border-warm pt-12">
            <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
              Tours Featuring {dest.name}
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {matchingTours.map((tour) => (
                <TourCard key={tour.slug} tour={tour} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
