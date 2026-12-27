import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `Privacy Policy | ${siteConfig.brandName}`,
  description: `How ${siteConfig.brandName} handles traveler inquiry contact details and booking requests.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-sm text-ink-muted">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink sm:text-base">
        <section>
          <h2 className="font-display text-xl font-semibold text-ocean">
            1. Information We Collect
          </h2>
          <p className="mt-2 text-ink-muted">
            When you submit a travel inquiry through {siteConfig.brandName}, we collect your
            contact details (name, email, phone or WhatsApp number, country) and trip
            preferences (dates, party size, pickup location, accommodation tier, transport
            needs, destinations, budget range, and special requests).
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-ocean">
            2. How We Use Your Details
          </h2>
          <p className="mt-2 text-ink-muted">
            We use your information strictly to prepare your customized Sri Lanka itinerary,
            send quotes, coordinate bookings, and communicate via your preferred channel
            (WhatsApp, Email, or Phone). We never sell or rent your personal details to third parties.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-ocean">
            3. Updating or Deleting Your Data
          </h2>
          <p className="mt-2 text-ink-muted">
            You may request a copy or deletion of your inquiry record at any time by emailing{" "}
            <a href={`mailto:${siteConfig.contact.email}`} className="font-semibold text-ocean underline">
              {siteConfig.contact.email}
            </a>{" "}
            with your inquiry reference code.
          </p>
        </section>
      </div>
    </article>
  );
}
