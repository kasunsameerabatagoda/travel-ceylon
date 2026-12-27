"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Globe2,
  Home,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { TOURS } from "@/data/tours";
import { DESTINATIONS } from "@/data/destinations";
import {
  ACCOMMODATION_LABELS,
  ACCOMMODATION_TIERS,
  BUDGET_RANGES_LKR,
  BUDGET_RANGES_USD,
  TRANSPORT_LABELS,
  TRANSPORT_TYPES,
  type AccommodationTier,
  type PreferredContact,
  type TransportType,
  type TravelerType,
} from "@/lib/validation";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/communication";

interface InquiryFormProps {
  initialTourSlug?: string;
  initialDestination?: string;
  initialTravelerType?: TravelerType;
}

interface SubmittedResult {
  referenceCode: string;
  fullName: string;
  email: string;
  travelerType: TravelerType;
  tourTitle: string | null;
  preferredContact: PreferredContact;
}

export function InquiryForm({
  initialTourSlug = "",
  initialDestination = "",
  initialTravelerType = "foreign",
}: InquiryFormProps) {
  const matchedTour = TOURS.find((t) => t.slug === initialTourSlug);

  const [travelerType, setTravelerType] = useState<TravelerType>(
    matchedTour?.audience === "local" ? "local" : initialTravelerType
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneWhatsapp, setPhoneWhatsapp] = useState(
    initialTravelerType === "local" ? "+94 " : ""
  );
  const [country, setCountry] = useState(
    initialTravelerType === "local" ? "Sri Lanka" : ""
  );
  const [preferredContact, setPreferredContact] =
    useState<PreferredContact>("whatsapp");

  const [tourSlug, setTourSlug] = useState(matchedTour?.slug ?? "");
  const [dateMode, setDateMode] = useState<"exact" | "flexible">("exact");
  const [arrivalDate, setArrivalDate] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [flexibleMonth, setFlexibleMonth] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [pickupLocation, setPickupLocation] = useState(
    initialTravelerType === "local"
      ? "Colombo"
      : "Bandaranaike Airport (CMB)"
  );
  const [accommodationTier, setAccommodationTier] =
    useState<AccommodationTier>("boutique");
  const [transportType, setTransportType] =
    useState<TransportType>("chauffeur_guide");
  const [destinations, setDestinations] = useState<string[]>(() => {
    if (initialDestination) return [initialDestination];
    if (matchedTour) {
      return matchedTour.destinations
        .map((s) => DESTINATIONS.find((d) => d.slug === s)?.name)
        .filter((v): v is string => Boolean(v));
    }
    return [];
  });
  const [budgetRange, setBudgetRange] = useState<string>(
    initialTravelerType === "local" ? BUDGET_RANGES_LKR[1] : BUDGET_RANGES_USD[2]
  );
  const [specialRequests, setSpecialRequests] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<SubmittedResult | null>(null);

  const budgetOptions =
    travelerType === "local" ? BUDGET_RANGES_LKR : BUDGET_RANGES_USD;

  function switchTravelerType(next: TravelerType) {
    setTravelerType(next);
    if (next === "local") {
      setCountry("Sri Lanka");
      if (!phoneWhatsapp) setPhoneWhatsapp("+94 ");
      if (pickupLocation === "Bandaranaike Airport (CMB)") setPickupLocation("Colombo");
      setBudgetRange(BUDGET_RANGES_LKR[1]);
      setTransportType("van_driver");
    } else {
      if (country === "Sri Lanka") setCountry("");
      if (phoneWhatsapp === "+94 ") setPhoneWhatsapp("");
      if (pickupLocation === "Colombo") setPickupLocation("Bandaranaike Airport (CMB)");
      setBudgetRange(BUDGET_RANGES_USD[2]);
      setTransportType("chauffeur_guide");
    }
  }

  function toggleDestination(name: string) {
    setDestinations((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setFieldErrors({});

    const selectedTour = TOURS.find((t) => t.slug === tourSlug);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          travelerType,
          fullName,
          email,
          phoneWhatsapp,
          country,
          preferredContact,
          tourSlug: selectedTour?.slug ?? null,
          tourTitle: selectedTour?.title ?? null,
          arrivalDate: dateMode === "exact" ? arrivalDate : null,
          departureDate: dateMode === "exact" ? departureDate : null,
          flexibleMonth: dateMode === "flexible" ? flexibleMonth : null,
          adults: Number(adults),
          children: Number(children),
          pickupLocation,
          accommodationTier,
          transportType,
          destinations,
          budgetRange,
          currency: travelerType === "local" ? "LKR" : "USD",
          specialRequests,
          sourcePage: matchedTour ? `/tours/${matchedTour.slug}` : "/inquire",
          company_website: honeypot,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Please check your inquiry details and try again.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      setSubmitted({
        referenceCode: data.referenceCode,
        fullName: data.inquiry?.fullName ?? fullName,
        email: data.inquiry?.email ?? email,
        travelerType: data.inquiry?.travelerType ?? travelerType,
        tourTitle: data.inquiry?.tourTitle ?? selectedTour?.title ?? null,
        preferredContact: data.inquiry?.preferredContact ?? preferredContact,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMessage(
        "Could not connect right now. Please try again or reach us directly on WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    const waHref = buildWhatsAppUrl(
      siteConfig.contact.whatsappNumber,
      `Ayubowan! I just submitted inquiry ${submitted.referenceCode} (${
        submitted.tourTitle || "Custom Sri Lanka Trip"
      }) under ${submitted.fullName}.`
    );

    return (
      <div className="rounded-3xl border border-tea/30 bg-white p-7 text-center shadow-md sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-tea-light text-tea">
          <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-3xl font-semibold text-ink">
          Ayubowan, {submitted.fullName.split(" ")[0]}!
        </h2>
        <p className="mt-2 text-sm text-ink-muted sm:text-base">
          Your Sri Lanka travel inquiry has been received. Our Travel Ceylon team will reply via{" "}
          <strong className="capitalize text-ink">{submitted.preferredContact}</strong> within 2 hours during business hours.
        </p>

        <div className="mx-auto mt-6 max-w-md rounded-2xl border border-border-warm bg-sand p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">
            Your Reference Code
          </p>
          <p className="mt-1 font-display text-3xl font-semibold text-ocean">
            {submitted.referenceCode}
          </p>
          <p className="mt-2 text-xs text-ink-muted">
            Confirmation details sent to {submitted.email} ({submitted.travelerType === "local" ? "Local LKR" : "Foreign USD"} Inquiry).
          </p>
        </div>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-tea px-7 text-sm font-semibold text-white transition hover:bg-tea/90"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Fast-Track on WhatsApp
          </a>
          <Link
            href="/tours"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-border-warm bg-white px-7 text-sm font-semibold text-ink hover:bg-sand-deep"
          >
            Browse More Tours
          </Link>
        </div>
      </div>
    );
  }

  const inputBase =
    "mt-1.5 w-full min-h-[46px] rounded-xl border border-border-warm bg-white px-3.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-8 rounded-3xl border border-border-warm bg-white p-5 shadow-md sm:p-8"
    >
      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company_website">Website</label>
        <input
          id="company_website"
          name="company_website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {/* SECTION 1: TRAVELER TYPE */}
      <fieldset>
        <legend className="font-display text-xl font-semibold text-ink">
          1. Are you a Foreign or Local Traveler?
        </legend>
        <p className="mt-1 text-xs text-ink-muted">
          This adjusts currency (USD / LKR), country, and pickup options automatically.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => switchTravelerType("foreign")}
            aria-pressed={travelerType === "foreign"}
            className={`flex min-h-[70px] items-center gap-3.5 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
              travelerType === "foreign"
                ? "border-ocean bg-ocean/5 text-ocean"
                : "border-border-warm bg-sand/40 text-ink hover:border-ocean/40"
            }`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean text-white">
              <Globe2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold">Foreign Traveler</p>
              <p className="text-xs text-ink-muted">Quotes in USD ($) • Airport pickup</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => switchTravelerType("local")}
            aria-pressed={travelerType === "local"}
            className={`flex min-h-[70px] items-center gap-3.5 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
              travelerType === "local"
                ? "border-tea bg-tea-light/60 text-tea"
                : "border-border-warm bg-sand/40 text-ink hover:border-tea/40"
            }`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tea text-white">
              <Home className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold">Local Sri Lankan</p>
              <p className="text-xs text-ink-muted">Quotes in LKR (Rs.) • Local deals</p>
            </div>
          </button>
        </div>
      </fieldset>

      <hr className="border-border-warm/80" />

      {/* SECTION 2: CONTACT DETAILS */}
      <fieldset className="space-y-4">
        <legend className="font-display text-xl font-semibold text-ink">
          2. Your Contact Details
        </legend>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-ink">
              Full Name <span className="text-cinnamon">*</span>
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              placeholder={travelerType === "local" ? "e.g., Kasun Perera" : "e.g., Emma Carter"}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.fullName)}
              className={inputBase}
            />
            {fieldErrors.fullName && (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-ink">
              Email Address <span className="text-cinnamon">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              className={inputBase}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="phoneWhatsapp" className="block text-sm font-medium text-ink">
              Phone / WhatsApp Number <span className="text-cinnamon">*</span>
            </label>
            <input
              id="phoneWhatsapp"
              name="phoneWhatsapp"
              type="tel"
              inputMode="tel"
              required
              autoComplete="tel"
              placeholder={travelerType === "local" ? "+94 77 123 4567" : "+44 7700 900077"}
              value={phoneWhatsapp}
              onChange={(e) => setPhoneWhatsapp(e.target.value)}
              aria-invalid={Boolean(fieldErrors.phoneWhatsapp)}
              className={inputBase}
            />
            {fieldErrors.phoneWhatsapp && (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.phoneWhatsapp}</p>
            )}
          </div>

          <div>
            <label htmlFor="country" className="block text-sm font-medium text-ink">
              Country of Residence <span className="text-cinnamon">*</span>
            </label>
            <input
              id="country"
              name="country"
              type="text"
              required
              autoComplete="country-name"
              placeholder="e.g., United Kingdom, Germany, Australia"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              aria-invalid={Boolean(fieldErrors.country)}
              className={inputBase}
            />
            {fieldErrors.country && (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.country}</p>
            )}
          </div>
        </div>

        <div>
          <span className="block text-sm font-medium text-ink">
            Preferred Contact Method <span className="text-cinnamon">*</span>
          </span>
          <div className="mt-2 flex flex-wrap gap-2.5">
            {[
              { value: "whatsapp", label: "WhatsApp", icon: MessageCircle },
              { value: "email", label: "Email", icon: Mail },
              { value: "phone", label: "Phone Call", icon: Phone },
            ].map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setPreferredContact(value as PreferredContact)}
                aria-pressed={preferredContact === value}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 text-xs font-semibold transition cursor-pointer sm:text-sm ${
                  preferredContact === value
                    ? "border-ocean bg-ocean text-white"
                    : "border-border-warm bg-sand/50 text-ink hover:border-ocean/50"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </fieldset>

      <hr className="border-border-warm/80" />

      {/* SECTION 3: REQUIRED TRIP DETAILS */}
      <fieldset className="space-y-5">
        <legend className="font-display text-xl font-semibold text-ink">
          3. Your Required Trip Details
        </legend>

        <div>
          <label htmlFor="tourSlug" className="block text-sm font-medium text-ink">
            Select Tour Package (or Custom Trip)
          </label>
          <select
            id="tourSlug"
            value={tourSlug}
            onChange={(e) => setTourSlug(e.target.value)}
            className={inputBase}
          >
            <option value="">Custom Sri Lanka Itinerary (Design from scratch)</option>
            {TOURS.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.title} ({t.days} Days)
              </option>
            ))}
          </select>
        </div>

        {/* Date mode switch */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-ink">
              Travel Dates <span className="text-cinnamon">*</span>
            </span>
            <div className="inline-flex rounded-full border border-border-warm bg-sand p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setDateMode("exact")}
                className={`rounded-full px-3 py-1.5 cursor-pointer ${
                  dateMode === "exact" ? "bg-ocean text-white" : "text-ink-muted"
                }`}
              >
                Exact Dates
              </button>
              <button
                type="button"
                onClick={() => setDateMode("flexible")}
                className={`rounded-full px-3 py-1.5 cursor-pointer ${
                  dateMode === "flexible" ? "bg-ocean text-white" : "text-ink-muted"
                }`}
              >
                Flexible Month
              </button>
            </div>
          </div>

          {dateMode === "exact" ? (
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="arrivalDate" className="block text-xs font-medium text-ink-muted">
                  Arrival / Start Date
                </label>
                <input
                  id="arrivalDate"
                  type="date"
                  value={arrivalDate}
                  onChange={(e) => setArrivalDate(e.target.value)}
                  className={inputBase}
                />
                {fieldErrors.arrivalDate && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.arrivalDate}</p>
                )}
              </div>
              <div>
                <label htmlFor="departureDate" className="block text-xs font-medium text-ink-muted">
                  Departure / End Date
                </label>
                <input
                  id="departureDate"
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className={inputBase}
                />
                {fieldErrors.departureDate && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.departureDate}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-2">
              <label htmlFor="flexibleMonth" className="sr-only">
                Preferred Travel Month
              </label>
              <input
                id="flexibleMonth"
                type="text"
                placeholder="e.g., March 2027 (approx. 8–10 days)"
                value={flexibleMonth}
                onChange={(e) => setFlexibleMonth(e.target.value)}
                className={inputBase}
              />
              {fieldErrors.arrivalDate && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.arrivalDate}</p>
              )}
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="adults" className="block text-sm font-medium text-ink">
              Adults (12+) <span className="text-cinnamon">*</span>
            </label>
            <input
              id="adults"
              type="number"
              min={1}
              max={30}
              value={adults}
              onChange={(e) => setAdults(Math.max(1, Number(e.target.value) || 1))}
              className={inputBase}
            />
          </div>
          <div>
            <label htmlFor="children" className="block text-sm font-medium text-ink">
              Children (0–11)
            </label>
            <input
              id="children"
              type="number"
              min={0}
              max={20}
              value={children}
              onChange={(e) => setChildren(Math.max(0, Number(e.target.value) || 0))}
              className={inputBase}
            />
          </div>
          <div>
            <label htmlFor="pickupLocation" className="block text-sm font-medium text-ink">
              Pickup Location <span className="text-cinnamon">*</span>
            </label>
            <input
              id="pickupLocation"
              type="text"
              placeholder="Airport / City / Hotel"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              className={inputBase}
            />
            {fieldErrors.pickupLocation && (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.pickupLocation}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="accommodationTier" className="block text-sm font-medium text-ink">
              Accommodation Level
            </label>
            <select
              id="accommodationTier"
              value={accommodationTier}
              onChange={(e) => setAccommodationTier(e.target.value as AccommodationTier)}
              className={inputBase}
            >
              {ACCOMMODATION_TIERS.map((tier) => (
                <option key={tier} value={tier}>
                  {ACCOMMODATION_LABELS[tier]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="transportType" className="block text-sm font-medium text-ink">
              Transport Preference
            </label>
            <select
              id="transportType"
              value={transportType}
              onChange={(e) => setTransportType(e.target.value as TransportType)}
              className={inputBase}
            >
              {TRANSPORT_TYPES.map((tr) => (
                <option key={tr} value={tr}>
                  {TRANSPORT_LABELS[tr]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="budgetRange" className="block text-sm font-medium text-ink">
              Estimated Budget ({travelerType === "local" ? "LKR" : "USD"})
            </label>
            <select
              id="budgetRange"
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              className={inputBase}
            >
              {budgetOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className="block text-sm font-medium text-ink">
            Places You&apos;d Like to Visit (select any)
          </span>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {DESTINATIONS.map((d) => {
              const selected = destinations.includes(d.name);
              return (
                <button
                  key={d.slug}
                  type="button"
                  onClick={() => toggleDestination(d.name)}
                  aria-pressed={selected}
                  className={`min-h-[38px] rounded-full border px-3.5 text-xs font-semibold transition cursor-pointer ${
                    selected
                      ? "border-ocean bg-ocean text-white"
                      : "border-border-warm bg-sand/60 text-ink hover:border-ocean/50"
                  }`}
                >
                  {selected ? "✓ " : "+ "}
                  {d.name}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="specialRequests" className="block text-sm font-medium text-ink">
            Special Requests &amp; Notes
          </label>
          <textarea
            id="specialRequests"
            rows={4}
            placeholder="Flight arrival time, child seat, honeymoon setup, vegetarian/halal meals, Ella train seats, wheelchair access, etc."
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border-warm bg-white px-3.5 py-3 text-sm text-ink placeholder:text-ink-muted/60 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
          />
          {fieldErrors.specialRequests && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.specialRequests}</p>
          )}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3 border-t border-border-warm pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-muted">
          Free quote • No card required • Private contact details protected
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-cinnamon px-8 text-base font-semibold text-white shadow-md transition hover:bg-cinnamon-dark disabled:opacity-70 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              Submitting Inquiry…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit Travel Inquiry
            </>
          )}
        </button>
      </div>
    </form>
  );
}
