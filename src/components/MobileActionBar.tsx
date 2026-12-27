"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, MessageCircle } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/communication";

export function MobileActionBar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname === "/inquire") {
    return null;
  }

  const waHref = buildWhatsAppUrl(
    siteConfig.contact.whatsappNumber,
    `Ayubowan! I'm interested in booking a Sri Lanka tour with ${siteConfig.brandName}.`
  );

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border-warm bg-sand/95 px-4 py-2.5 backdrop-blur-md md:hidden"
      role="region"
      aria-label="Quick booking actions"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-tea px-3 text-sm font-semibold text-white shadow-sm"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>
        <Link
          href="/inquire"
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-cinnamon px-3 text-sm font-semibold text-white shadow-sm"
        >
          <CalendarCheck className="h-4 w-4" aria-hidden="true" />
          Inquire Now
        </Link>
      </div>
    </div>
  );
}
