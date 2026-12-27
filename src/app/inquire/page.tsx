import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/communication";
import { InquiryForm } from "@/components/InquiryForm";

export const metadata: Metadata = {
  title: `Submit a Sri Lanka Travel Inquiry & Free Quote | ${siteConfig.brandName}`,
  description:
    "Send your Sri Lanka trip details and contact info for a free tailor-made itinerary and quote in USD (foreign travelers) or LKR (local travelers).",
  alternates: { canonical: "/inquire" },
};

export default async function InquirePage({
  searchParams,
}: {
  searchParams: Promise<{ tour?: string; destination?: string; type?: string }>;
}) {
  const { tour, destination, type } = await searchParams;
  const initialTravelerType = type === "local" ? "local" : "foreign";
  const waHref = buildWhatsAppUrl(
    siteConfig.contact.whatsappNumber,
    `Ayubowan! I'd like help planning a Sri Lanka trip with ${siteConfig.brandName}.`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-cinnamon">
          Free Custom Quote
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-5xl">
          Plan Your Sri Lanka Journey
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          Share your contact details and required trip preferences below. Both <strong>foreign</strong> and <strong>local Sri Lankan</strong> travelers receive a personalized response within 2 hours.
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-3 lg:items-start">
        <div className="lg:col-span-2">
          <InquiryForm
            initialTourSlug={tour}
            initialDestination={destination}
            initialTravelerType={initialTravelerType}
          />
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="rounded-3xl bg-ocean p-6 text-white shadow-md">
            <h2 className="font-display text-xl font-semibold">
              Prefer Instant Chat?
            </h2>
            <p className="mt-2 text-sm text-white/80">
              Speak directly with our Travel Ceylon team in Kiribathgoda on WhatsApp or phone for quick availability checks.
            </p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-tea px-5 text-sm font-semibold text-white transition hover:bg-tea/90"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat on WhatsApp
            </a>

            <ul className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm text-white/85">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-amber-200" aria-hidden="true" />
                <a href={`tel:${siteConfig.contact.phoneHref}`} className="hover:text-white">
                  {siteConfig.contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-amber-200" aria-hidden="true" />
                <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-white">
                  {siteConfig.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" aria-hidden="true" />
                <span>{siteConfig.contact.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" aria-hidden="true" />
                <span>{siteConfig.contact.hours}</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-border-warm bg-white p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-tea" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-ink">Your privacy matters</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Your phone, email, and trip details are only shared with our assigned travel specialist to answer your inquiry. Zero spam, ever.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
