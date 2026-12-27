import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  Clock,
  Globe2,
  Home as HomeIcon,
  MessageCircle,
  ShieldCheck,
  Star,
  CheckCircle2,
  Car,
} from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { DESTINATIONS } from "@/data/destinations";
import { getFeaturedTours } from "@/data/tours";
import { FAQS } from "@/data/faqs";
import { buildWhatsAppUrl } from "@/lib/communication";
import { TourCard } from "@/components/TourCard";
import { DestinationCard } from "@/components/DestinationCard";
import { JsonLd } from "@/components/JsonLd";

const TESTIMONIALS = [
  {
    name: "Rachel & Tom Mitchell",
    origin: "Melbourne, Australia",
    badge: "Foreign Travelers",
    text: "From landing at Colombo airport to our final sunset in Galle Fort, every transfer, train seat, and boutique hotel ran like clockwork. Our driver felt like family by day three!",
  },
  {
    name: "Tharushi & Nuwan Jayawardena",
    origin: "Maharagama, Sri Lanka",
    badge: "Local Weekend Trip",
    text: "Booked a 3-day Nuwara Eliya family van escape in LKR. Super quick WhatsApp quote, clean KDH van, honest pricing with zero hidden fuel charges. Definitely booking again.",
  },
  {
    name: "Lukas & Elena Meyer",
    origin: "Zurich, Switzerland",
    badge: "Honeymooners",
    text: "They tailored a 10-day itinerary combining Sigiriya, misty tea hills, a leopard sighting in Yala, and a peaceful beachfront villa in Mirissa. Best trip we've ever taken.",
  },
];

export default function HomePage() {
  const featuredTours = getFeaturedTours();
  const waHref = buildWhatsAppUrl(
    siteConfig.contact.whatsappNumber,
    `Ayubowan! I'd love help planning a Sri Lanka trip with ${siteConfig.brandName}.`
  );

  const travelAgencySchema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: siteConfig.brandName,
    description: siteConfig.shortDescription,
    url: siteConfig.siteUrl,
    telephone: siteConfig.contact.phoneHref,
    email: siteConfig.contact.email,
    image: `${siteConfig.siteUrl}/images/hero-sigiriya.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "No. 25, Housing Scheme, Madonna",
      addressLocality: "Kiribathgoda",
      addressCountry: "LK",
    },
    areaServed: "Sri Lanka",
    priceRange: "$$",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "312",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={travelAgencySchema} />
      <JsonLd data={faqSchema} />

      {/* HERO SECTION */}
      <section className="relative flex min-h-[560px] items-center overflow-hidden bg-ocean-dark lg:min-h-[650px]">
        <Image
          src="/images/hero-sigiriya.jpg"
          alt="Sigiriya Lion Rock fortress rising above lush emerald jungle at golden sunrise in Sri Lanka"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#062428]/90 via-[#09363b]/65 to-[#09363b]/25" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-amber-200 backdrop-blur-xs">
              <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
              For Foreign &amp; Local Travelers
            </span>

            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Discover Sri Lanka, tailored to your pace.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              Private chauffeur-guided tours, misty hill-country trains, Yala leopard safaris, and sunny beach escapes — priced transparently in <strong>USD</strong> and <strong>LKR</strong>.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/inquire"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-cinnamon px-7 text-base font-semibold text-white shadow-lg transition hover:bg-cinnamon-dark"
              >
                <CalendarCheck className="h-5 w-5" aria-hidden="true" />
                Plan My Free Inquiry
              </Link>
              <Link
                href="/tours"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 text-base font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                Explore Tour Packages
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-white/85 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
                Free custom quote
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
                No online prepayment
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
                Reply within 2 hours
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STATS STRIP */}
      <section className="relative z-20 mx-auto -mt-8 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-border-warm bg-white p-5 shadow-md sm:grid-cols-4 sm:p-6">
          {[
            { icon: Star, label: "Guest Rating", value: siteConfig.stats.rating },
            { icon: Globe2, label: "Travelers Hosted", value: siteConfig.stats.travelersHosted },
            { icon: Clock, label: "Avg. Quote Time", value: siteConfig.stats.avgResponseTime },
            { icon: ShieldCheck, label: "Trusted Team", value: siteConfig.stats.localExperts },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean/10 text-ocean">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-base font-bold text-ink sm:text-lg">{value}</p>
                <p className="text-xs text-ink-muted">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED DESTINATIONS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cinnamon">
              Iconic Regions
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
              Explore Sri Lanka&apos;s Highlights
            </h2>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean hover:text-cinnamon transition"
          >
            View all 8 destinations
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DESTINATIONS.slice(0, 8).map((dest) => (
            <DestinationCard key={dest.slug} destination={dest} />
          ))}
        </div>
      </section>

      {/* CURATED TOUR PACKAGES */}
      <section className="border-y border-border-warm bg-sand-deep/60 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-cinnamon">
                Hand-Crafted Itineraries
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
                Popular Sri Lanka Tour Packages
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ink-muted sm:text-base">
                Every itinerary is 100% customizable. Switch between <strong>USD</strong> and <strong>LKR</strong> at the top of the page anytime.
              </p>
            </div>
            <Link
              href="/tours"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean hover:text-cinnamon transition"
            >
              Browse all packages
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredTours.map((tour) => (
              <TourCard key={tour.slug} tour={tour} />
            ))}
          </div>
        </div>
      </section>

      {/* FOREIGN VS LOCAL TRAVELER VALUE CARDS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-cinnamon">
            One Island, Two Seamless Experiences
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Built for International &amp; Local Travelers
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="flex flex-col rounded-3xl border border-border-warm bg-white p-7 shadow-xs sm:p-8">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ocean text-white">
              <Globe2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
              Foreign Travelers
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Hassle-free multi-day Sri Lanka circuits designed for international guests arriving via Bandaranaike Airport (CMB).
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-ink">
              {[
                "Meet-and-greet airport pickup & flight delay tracking",
                "English-speaking licensed chauffeur-guides",
                "Scenic Ella train ticket & ETA visa guidance",
                "Transparent USD quotes with curated boutique/4★/5★ stays",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-tea" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <Link
                href="/inquire?type=foreign"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ocean px-6 text-sm font-semibold text-white transition hover:bg-ocean-dark"
              >
                Request Foreign Traveler Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col rounded-3xl border border-border-warm bg-white p-7 shadow-xs sm:p-8">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tea text-white">
              <HomeIcon className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
              Local Sri Lankan Travelers
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Affordable weekend getaways, family holidays, and group trips across the island quoted directly in LKR.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-ink">
              {[
                "Clear LKR rates — fuel, highway tolls & driver stay included",
                "Doorstep pickup from Colombo, Gampaha, Kandy or Galle",
                "Private A/C cars & spacious KDH vans for families/groups",
                "Instant WhatsApp confirmation for Poya & long weekends",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-tea" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <Link
                href="/inquire?type=local"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-tea px-6 text-sm font-semibold text-white transition hover:bg-tea/90"
              >
                Request Local LKR Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-ocean py-16 text-white lg:py-20 scroll-mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-200">
              Simple &amp; Transparent
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              How Booking Works
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: CalendarCheck,
                title: "Share Your Trip Details",
                desc: "Submit your contact details, travel dates, group size, preferred hotels, and Sri Lanka places you'd love to see.",
              },
              {
                step: "02",
                icon: MessageCircle,
                title: "Get a Tailored Quote",
                desc: "Our Sri Lanka travel specialist replies via WhatsApp, Email, or Phone with a personalized plan and transparent USD/LKR price.",
              },
              {
                step: "03",
                icon: Car,
                title: "Travel With Peace of Mind",
                desc: "Confirm when ready, meet your friendly private chauffeur-guide, and enjoy 24/7 local support throughout your journey.",
              },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div
                key={step}
                className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cinnamon text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-3xl font-semibold text-white/30">
                    {step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-cinnamon">
            Traveler Stories
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Loved by Guests Worldwide &amp; at Home
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.name}
              className="flex flex-col rounded-2xl border border-border-warm bg-white p-6 shadow-xs"
            >
              <div className="flex gap-0.5 text-amber-500" aria-label="5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="h-4 w-4 fill-current" aria-hidden="true" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink">
                &ldquo;{t.text}&rdquo;
              </blockquote>
              <figcaption className="mt-5 flex items-center justify-between gap-2 border-t border-border-warm/80 pt-4">
                <div>
                  <p className="text-sm font-semibold text-ink">{t.name}</p>
                  <p className="text-xs text-ink-muted">{t.origin}</p>
                </div>
                <span className="rounded-full bg-sand-deep px-2.5 py-1 text-[11px] font-semibold text-ocean">
                  {t.badge}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="border-t border-border-warm bg-sand-deep/50 py-16 lg:py-20 scroll-mt-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cinnamon">
              Common Questions
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-9 space-y-3">
            {FAQS.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-border-warm bg-white px-5 py-4 shadow-2xs"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-ink sm:text-base">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="faq-chevron h-5 w-5 shrink-0 text-ocean transition-transform duration-200"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* BOTTOM CALL TO ACTION */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-ocean px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
          <div className="mx-auto max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-200">
              Start Planning Today
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
              Ready for Your Unforgettable Sri Lanka Journey?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">
              Share your dates, traveler contact details, and dream stops — we&apos;ll send a free custom itinerary and transparent quote in USD or LKR.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/inquire"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-cinnamon px-8 text-base font-semibold text-white transition hover:bg-cinnamon-dark"
              >
                Submit Travel Inquiry
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-8 text-base font-semibold text-white transition hover:bg-white/20"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
