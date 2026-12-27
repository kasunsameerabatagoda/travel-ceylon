"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Download,
  Globe2,
  Home,
  Inbox,
  RefreshCw,
  Search,
  ChevronRight,
  MessageSquare,
} from "lucide-react";
import type { InquiryRecord, InquiryStats } from "@/lib/db/types";
import {
  formatDatesSummary,
  formatTravelersSummary,
  INQUIRY_STATUSES,
  STATUS_LABELS,
  type InquiryStatus,
} from "@/lib/validation";

const STATUS_BADGE_STYLES: Record<InquiryStatus, string> = {
  new: "bg-cinnamon/15 text-cinnamon-dark border-cinnamon/30",
  in_review: "bg-amber-100 text-amber-900 border-amber-300",
  quoted: "bg-sky-100 text-sky-900 border-sky-300",
  confirmed: "bg-tea-light text-tea border-tea/30",
  closed: "bg-slate-100 text-slate-600 border-slate-300",
};

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function AdminInboxClient({
  initialInquiries,
  initialStats,
}: {
  initialInquiries: InquiryRecord[];
  initialStats: InquiryStats;
}) {
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(initialInquiries);
  const [stats, setStats] = useState<InquiryStats>(initialStats);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (typeFilter !== "all") qs.set("travelerType", typeFilter);
      if (search.trim()) qs.set("search", search.trim());

      const res = await fetch(`/api/admin/inquiries?${qs.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setInquiries(data.inquiries ?? []);
      if (data.stats) setStats(data.stats);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchList();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchList]);

  const exportUrl = (() => {
    const qs = new URLSearchParams();
    if (statusFilter !== "all") qs.set("status", statusFilter);
    if (typeFilter !== "all") qs.set("travelerType", typeFilter);
    if (search.trim()) qs.set("search", search.trim());
    return `/api/admin/inquiries/export?${qs.toString()}`;
  })();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            Traveler Inquiries
          </h1>
          <p className="text-sm text-ink-muted">
            Review traveler contact details, trip preferences, and reply via WhatsApp, Email, or Phone.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchList}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-border-warm bg-white px-4 text-xs font-semibold text-ink hover:bg-sand-deep cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            Refresh
          </button>
          <a
            href={exportUrl}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-ocean px-4 text-xs font-semibold text-white hover:bg-ocean-dark"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </a>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Total", value: stats.total, color: "text-ink" },
          { label: "New / Unread", value: stats.newCount, color: "text-cinnamon" },
          { label: "Quoted", value: stats.quotedCount, color: "text-sky-700" },
          { label: "Confirmed", value: stats.confirmedCount, color: "text-tea" },
          { label: "Foreign", value: stats.foreignCount, color: "text-ocean" },
          { label: "Local LKR", value: stats.localCount, color: "text-tea" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-border-warm bg-white p-4 shadow-2xs"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              {kpi.label}
            </p>
            <p className={`mt-1 font-display text-2xl font-semibold ${kpi.color}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="space-y-3 rounded-2xl border border-border-warm bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search name, ref code, email, phone, country, destination…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-border-warm bg-sand/40 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            />
          </div>

          <div
            className="inline-flex shrink-0 rounded-full border border-border-warm bg-sand p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Filter by traveler type"
          >
            {[
              { value: "all", label: "All" },
              { value: "foreign", label: "Foreign" },
              { value: "local", label: "Local" },
            ].map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTypeFilter(t.value)}
                className={`rounded-full px-3.5 py-2 cursor-pointer transition ${
                  typeFilter === t.value
                    ? "bg-ocean text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`min-h-[34px] rounded-full px-3.5 text-xs font-semibold cursor-pointer ${
              statusFilter === "all"
                ? "bg-ink text-white"
                : "bg-sand-deep text-ink-muted hover:text-ink"
            }`}
          >
            All Statuses
          </button>
          {INQUIRY_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`min-h-[34px] rounded-full px-3.5 text-xs font-semibold cursor-pointer ${
                statusFilter === st
                  ? "bg-ink text-white"
                  : "bg-sand-deep text-ink-muted hover:text-ink"
              }`}
            >
              {STATUS_LABELS[st]}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {inquiries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-warm bg-white p-12 text-center">
          <Inbox className="mx-auto h-10 w-10 text-ink-muted/60" aria-hidden="true" />
          <p className="mt-3 font-display text-xl font-semibold text-ink">
            No inquiries found
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Adjust your filters or wait for new submissions from the website.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Card List */}
          <div className="grid gap-3 md:hidden">
            {inquiries.map((inq) => (
              <Link
                key={inq.id}
                href={`/admin/inquiries/${inq.id}`}
                className="block rounded-2xl border border-border-warm bg-white p-4 shadow-2xs active:bg-sand/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold tracking-wider text-ocean">
                      {inq.referenceCode}
                    </span>
                    <h2 className="mt-0.5 text-base font-semibold text-ink">
                      {inq.fullName}
                    </h2>
                    <p className="text-xs text-ink-muted">
                      {inq.country} • {inq.phoneWhatsapp}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_STYLES[inq.status]}`}
                  >
                    {STATUS_LABELS[inq.status]}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sand-deep px-2.5 py-1 font-medium text-ink">
                    {inq.travelerType === "foreign" ? (
                      <Globe2 className="h-3 w-3 text-ocean" />
                    ) : (
                      <Home className="h-3 w-3 text-tea" />
                    )}
                    {inq.travelerType === "foreign" ? "Foreign" : "Local"}
                  </span>
                  <span>{formatDatesSummary(inq)}</span>
                  <span>• {formatTravelersSummary(inq.adults, inq.children)}</span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-border-warm/80 pt-3 text-xs">
                  <span className="truncate font-medium text-ink pr-2">
                    {inq.tourTitle || "Custom Sri Lanka Trip"}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-ocean">
                    Open
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border-warm bg-white shadow-2xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border-warm bg-sand text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <tr>
                    <th className="px-4 py-3.5">Ref / Date</th>
                    <th className="px-4 py-3.5">Traveler &amp; Contact</th>
                    <th className="px-4 py-3.5">Trip Details</th>
                    <th className="px-4 py-3.5">Budget / Quote</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm/70">
                  {inquiries.map((inq) => (
                    <tr key={inq.id} className="transition hover:bg-sand/50">
                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <div className="font-semibold text-ocean">{inq.referenceCode}</div>
                        <div className="text-xs text-ink-muted">
                          {formatShortDate(inq.createdAt)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-ink">{inq.fullName}</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-sand-deep px-2 py-0.5 text-[10px] font-bold uppercase text-ink-muted">
                            {inq.travelerType === "foreign" ? "Foreign" : "Local"}
                          </span>
                        </div>
                        <div className="text-xs text-ink-muted">{inq.email}</div>
                        <div className="text-xs text-ink-muted">
                          {inq.phoneWhatsapp} • {inq.country}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-medium text-ink">
                          {inq.tourTitle || "Custom Sri Lanka Trip"}
                        </div>
                        <div className="text-xs text-ink-muted">
                          {formatDatesSummary(inq)} • {formatTravelersSummary(inq.adults, inq.children)}
                        </div>
                        {inq.destinations.length > 0 && (
                          <div className="mt-0.5 text-xs text-ink-muted">
                            {inq.destinations.slice(0, 4).join(", ")}
                            {inq.destinations.length > 4 ? ` +${inq.destinations.length - 4}` : ""}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <div className="text-xs font-medium text-ink-muted">{inq.budgetRange}</div>
                        {inq.quotedAmount && (
                          <div className="mt-0.5 text-xs font-bold text-tea">
                            Quote: {inq.quotedAmount}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE_STYLES[inq.status]}`}
                        >
                          {STATUS_LABELS[inq.status]}
                        </span>
                        {Boolean(inq.replyCount) && (
                          <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-ink-muted">
                            <MessageSquare className="h-3 w-3" aria-hidden="true" />
                            {inq.replyCount} {inq.replyCount === 1 ? "reply" : "replies"}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                        <Link
                          href={`/admin/inquiries/${inq.id}`}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-ocean px-3.5 text-xs font-semibold text-white transition hover:bg-ocean-dark"
                        >
                          View &amp; Reply
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
