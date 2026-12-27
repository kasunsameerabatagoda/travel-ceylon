"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Compass, Menu, X, ShieldCheck } from "lucide-react";
import { useCurrency } from "./CurrencyContext";
import { siteConfig } from "@/lib/site-config";

const NAV_LINKS = [
  { href: "/tours", label: "Tours" },
  { href: "/destinations", label: "Destinations" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { currency, setCurrency } = useCurrency();

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  // Admin portal renders its own focused workspace chrome
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border-warm/90 bg-sand/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-ocean transition hover:opacity-90"
            aria-label={`${siteConfig.brandName} home`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ocean text-white shadow-sm">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg font-semibold tracking-tight text-ink">
                {siteConfig.brandName}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cinnamon">
                Sri Lanka Travel
              </span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href !== "/" &&
                !link.href.includes("#") &&
                pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition ${
                    active ? "text-ocean font-semibold" : "text-ink-muted hover:text-ocean"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <div
              role="group"
              aria-label="Display currency"
              className="inline-flex rounded-full border border-border-warm bg-white p-0.5 text-xs font-semibold"
            >
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                aria-pressed={currency === "USD"}
                className={`rounded-full px-3 py-1.5 transition cursor-pointer ${
                  currency === "USD"
                    ? "bg-ocean text-white shadow-xs"
                    : "text-ink-muted hover:text-ocean"
                }`}
              >
                USD $
              </button>
              <button
                type="button"
                onClick={() => setCurrency("LKR")}
                aria-pressed={currency === "LKR"}
                className={`rounded-full px-3 py-1.5 transition cursor-pointer ${
                  currency === "LKR"
                    ? "bg-ocean text-white shadow-xs"
                    : "text-ink-muted hover:text-ocean"
                }`}
              >
                LKR Rs
              </button>
            </div>

            <Link
              href="/inquire"
              className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-cinnamon px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-cinnamon-dark"
            >
              Plan My Trip
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setCurrency(currency === "USD" ? "LKR" : "USD")}
              className="min-h-[40px] rounded-full border border-border-warm bg-white px-3 text-xs font-bold text-ocean"
              aria-label={`Switch currency (currently ${currency})`}
            >
              {currency}
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-warm bg-white text-ink"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div
          id="mobile-nav-drawer"
          className="fixed inset-x-0 top-16 bottom-0 z-50 bg-ink/40 backdrop-blur-xs md:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="flex flex-col gap-2 border-b border-border-warm bg-sand p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[48px] items-center rounded-xl px-4 text-base font-medium text-ink transition hover:bg-sand-deep"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/inquire"
                onClick={() => setDrawerOpen(false)}
                className="mt-2 flex min-h-[48px] items-center justify-center rounded-xl bg-cinnamon px-4 text-base font-semibold text-white"
              >
                Submit Travel Inquiry
              </Link>
              <Link
                href="/admin"
                onClick={() => setDrawerOpen(false)}
                className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border-warm bg-white px-4 text-sm font-medium text-ink-muted"
              >
                <ShieldCheck className="h-4 w-4 text-ocean" />
                Admin Portal
              </Link>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
