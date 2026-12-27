import type { Metadata } from "next";
import Link from "next/link";
import { Compass, ExternalLink } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { getAdminSession } from "@/lib/auth";
import { AdminSignOutButton } from "@/components/AdminSignOutButton";

export const metadata: Metadata = {
  title: `Admin Dashboard | ${siteConfig.brandName}`,
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  return (
    <div className="min-h-screen bg-[#f4f1ea]">
      <header className="sticky top-0 z-30 border-b border-border-warm bg-ocean text-white shadow-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/admin" className="flex items-center gap-2.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-base font-semibold sm:text-lg">
                {siteConfig.brandName}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-200">
                Inquiries Admin
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white/10 px-3.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">View Site</span>
            </Link>
            {session && <AdminSignOutButton />}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {children}
      </div>
    </div>
  );
}
