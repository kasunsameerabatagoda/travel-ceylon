"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Mail, MapPin, Phone, MessageCircle, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/communication";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const waHref = buildWhatsAppUrl(
    siteConfig.contact.whatsappNumber,
    `Ayubowan ${siteConfig.brandName}! I'd like help planning a Sri Lanka trip.`
  );

  return (
    <footer className="border-t border-ocean-dark/10 bg-ocean text-white/90 pb-24 md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-semibold">
              {siteConfig.brandName}
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-white/75">
            {siteConfig.shortDescription}
          </p>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-tea px-4 text-sm font-semibold text-white transition hover:bg-tea/90"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Chat on WhatsApp
          </a>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-amber-200/90">
            Explore
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li><Link href="/tours" className="hover:text-white">All Tour Packages</Link></li>
            <li><Link href="/tours?category=local-weekend" className="hover:text-white">Local Weekend Escapes</Link></li>
            <li><Link href="/destinations" className="hover:text-white">Sri Lanka Destinations</Link></li>
            <li><Link href="/inquire" className="hover:text-white">Custom Trip Inquiry</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-amber-200/90">
            Top Regions
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li><Link href="/destinations/sigiriya" className="hover:text-white">Sigiriya & Cultural Triangle</Link></li>
            <li><Link href="/destinations/ella" className="hover:text-white">Ella & Hill Country</Link></li>
            <li><Link href="/destinations/yala" className="hover:text-white">Yala National Park</Link></li>
            <li><Link href="/destinations/mirissa" className="hover:text-white">Mirissa & Galle Fort</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-amber-200/90">
            Colombo Desk
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" aria-hidden="true" />
              <span>{siteConfig.contact.address}</span>
            </li>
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
          </ul>
          <p className="mt-3 text-xs text-white/60">{siteConfig.contact.hours}</p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/65 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {siteConfig.brandName}. Crafted in Sri Lanka.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/sitemap.xml" className="hover:text-white">Sitemap</Link>
            <Link href="/admin" className="inline-flex items-center gap-1 hover:text-white">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
