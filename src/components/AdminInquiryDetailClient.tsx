"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Car,
  Check,
  Copy,
  Globe2,
  Home,
  Hotel,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Send,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import type { InquiryDetail } from "@/lib/db/types";
import {
  ACCOMMODATION_LABELS,
  formatDatesSummary,
  formatTravelersSummary,
  INQUIRY_STATUSES,
  STATUS_LABELS,
  TRANSPORT_LABELS,
  type InquiryStatus,
  type ReplyChannel,
} from "@/lib/validation";
import {
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  REPLY_TEMPLATES,
} from "@/lib/communication";

export function AdminInquiryDetailClient({
  initialInquiry,
  emailApiConfigured,
}: {
  initialInquiry: InquiryDetail;
  emailApiConfigured: boolean;
}) {
  const router = useRouter();
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  const [inquiry, setInquiry] = useState<InquiryDetail>(initialInquiry);
  const [status, setStatus] = useState<InquiryStatus>(initialInquiry.status);
  const [quotedAmount, setQuotedAmount] = useState(initialInquiry.quotedAmount ?? "");
  const [adminNotes, setAdminNotes] = useState(initialInquiry.adminNotes ?? "");
  const [savingMeta, setSavingMeta] = useState(false);
  const [metaSaved, setMetaSaved] = useState(false);

  const templateCtx = {
    fullName: inquiry.fullName,
    referenceCode: inquiry.referenceCode,
    tourTitle: inquiry.tourTitle,
    datesSummary: formatDatesSummary(inquiry),
    travelersSummary: formatTravelersSummary(inquiry.adults, inquiry.children),
    quotedAmount: quotedAmount || inquiry.quotedAmount,
  };

  const [replySubject, setReplySubject] = useState(
    REPLY_TEMPLATES[0].subject(templateCtx)
  );
  const [replyMessage, setReplyMessage] = useState(
    REPLY_TEMPLATES[0].body(templateCtx)
  );
  const [sendingReply, setSendingReply] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  function applyTemplate(templateId: string) {
    const tpl = REPLY_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setReplySubject(tpl.subject(templateCtx));
    setReplyMessage(tpl.body(templateCtx));
  }

  async function copyText(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  async function saveMeta() {
    setSavingMeta(true);
    setErrorMsg(null);
    setMetaSaved(false);
    try {
      const res = await fetch(`/api/admin/inquiries/${inquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          quotedAmount: quotedAmount.trim() || null,
          adminNotes: adminNotes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not save changes.");
        return;
      }
      setInquiry((prev) => ({ ...prev, ...data.inquiry }));
      setMetaSaved(true);
      setTimeout(() => setMetaSaved(false), 2200);
    } finally {
      setSavingMeta(false);
    }
  }

  async function logAndSendReply(
    channel: ReplyChannel,
    options?: { openExternal?: boolean; sendEmailNow?: boolean; newStatus?: InquiryStatus }
  ) {
    if (!replyMessage.trim()) {
      setErrorMsg("Please enter a reply message or note first.");
      return;
    }

    setSendingReply(true);
    setErrorMsg(null);
    setFeedback(null);

    if (options?.openExternal) {
      if (channel === "whatsapp") {
        window.open(
          buildWhatsAppUrl(inquiry.phoneWhatsapp, replyMessage),
          "_blank",
          "noopener,noreferrer"
        );
      } else if (channel === "email") {
        window.location.href = buildMailtoUrl(
          inquiry.email,
          replySubject,
          replyMessage
        );
      } else if (channel === "phone") {
        window.location.href = buildTelUrl(inquiry.phoneWhatsapp);
      }
    }

    try {
      const res = await fetch(`/api/admin/inquiries/${inquiry.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          message: replyMessage,
          subject: replySubject,
          quotedAmount: quotedAmount.trim() || null,
          newStatus: options?.newStatus,
          sendEmailNow: Boolean(options?.sendEmailNow),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not save reply log.");
        return;
      }
      if (data.inquiry) {
        setInquiry(data.inquiry);
        setStatus(data.inquiry.status);
        setQuotedAmount(data.inquiry.quotedAmount ?? "");
      }
      if (channel === "email" && data.sentViaApi) {
        setFeedback(`Email sent directly to ${inquiry.email} and logged!`);
      } else if (channel === "note") {
        setFeedback("Internal note saved to timeline.");
      } else {
        setFeedback(`Reply logged via ${channel.toUpperCase()}.`);
      }
    } finally {
      setSendingReply(false);
    }
  }

  async function confirmDelete() {
    const res = await fetch(`/api/admin/inquiries/${inquiry.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      deleteDialogRef.current?.close();
      setErrorMsg("Failed to delete inquiry.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin"
          className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-semibold text-ocean hover:text-cinnamon"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Inquiries
        </Link>

        <button
          type="button"
          onClick={() => deleteDialogRef.current?.showModal()}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Delete Inquiry
        </button>
      </div>

      {/* Title Banner */}
      <div className="flex flex-col gap-3 rounded-3xl border border-border-warm bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-ocean px-3 py-0.5 text-xs font-bold text-white">
              {inquiry.referenceCode}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-sand-deep px-3 py-0.5 text-xs font-semibold text-ink">
              {inquiry.travelerType === "foreign" ? (
                <Globe2 className="h-3.5 w-3.5 text-ocean" />
              ) : (
                <Home className="h-3.5 w-3.5 text-tea" />
              )}
              {inquiry.travelerType === "foreign" ? "Foreign Traveler (USD)" : "Local Sri Lankan (LKR)"}
            </span>
            <span className="text-xs text-ink-muted">
              Submitted {new Date(inquiry.createdAt).toLocaleString()}
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {inquiry.fullName}
          </h1>
          <p className="text-sm text-ink-muted">
            {inquiry.tourTitle || "Custom Sri Lanka Itinerary"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={buildWhatsAppUrl(inquiry.phoneWhatsapp, replyMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-tea px-4 text-xs font-semibold text-white hover:bg-tea/90"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
          <a
            href={buildMailtoUrl(inquiry.email, replySubject, replyMessage)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-ocean px-4 text-xs font-semibold text-white hover:bg-ocean-dark"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Email
          </a>
          <a
            href={buildTelUrl(inquiry.phoneWhatsapp)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-border-warm bg-sand px-4 text-xs font-semibold text-ink hover:bg-sand-deep"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call
          </a>
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {errorMsg}
        </div>
      )}
      {feedback && (
        <div role="status" className="rounded-xl border border-tea/30 bg-tea-light px-4 py-3 text-sm font-medium text-tea">
          {feedback}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* LEFT 2 COLUMNS: Contact + Trip Details + Reply Composer + Timeline */}
        <div className="space-y-6 lg:col-span-2">
          {/* Contact Details */}
          <section className="rounded-2xl border border-border-warm bg-white p-5 shadow-2xs sm:p-6">
            <h2 className="font-display text-xl font-semibold text-ink">
              Traveler Contact Details
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-sand/70 p-3.5">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Full Name
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{inquiry.fullName}</dd>
              </div>
              <div className="rounded-xl bg-sand/70 p-3.5">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Country of Residence
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{inquiry.country}</dd>
              </div>
              <div className="flex items-start justify-between gap-2 rounded-xl bg-sand/70 p-3.5">
                <div className="min-w-0">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    Email
                  </dt>
                  <dd className="mt-1 truncate text-sm font-semibold text-ocean">
                    <a href={`mailto:${inquiry.email}`} className="hover:underline">
                      {inquiry.email}
                    </a>
                  </dd>
                </div>
                <button
                  type="button"
                  onClick={() => copyText("email", inquiry.email)}
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-white cursor-pointer"
                  aria-label="Copy email"
                >
                  {copiedField === "email" ? <Check className="h-4 w-4 text-tea" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex items-start justify-between gap-2 rounded-xl bg-sand/70 p-3.5">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    Phone / WhatsApp
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ocean">
                    <a href={buildTelUrl(inquiry.phoneWhatsapp)} className="hover:underline">
                      {inquiry.phoneWhatsapp}
                    </a>
                  </dd>
                </div>
                <button
                  type="button"
                  onClick={() => copyText("phone", inquiry.phoneWhatsapp)}
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-white cursor-pointer"
                  aria-label="Copy phone number"
                >
                  {copiedField === "phone" ? <Check className="h-4 w-4 text-tea" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </dl>
            <p className="mt-3 text-xs text-ink-muted">
              Preferred reply channel:{" "}
              <strong className="capitalize text-ink">{inquiry.preferredContact}</strong>
            </p>
          </section>

          {/* Trip Requirements */}
          <section className="rounded-2xl border border-border-warm bg-white p-5 shadow-2xs sm:p-6">
            <h2 className="font-display text-xl font-semibold text-ink">
              Required Trip Details
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-cinnamon" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">Travel Dates</dt>
                  <dd className="text-sm font-semibold text-ink">{formatDatesSummary(inquiry)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-ocean" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">Group Size</dt>
                  <dd className="text-sm font-semibold text-ink">
                    {formatTravelersSummary(inquiry.adults, inquiry.children)}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-tea" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">Pickup Location</dt>
                  <dd className="text-sm font-semibold text-ink">{inquiry.pickupLocation}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Hotel className="mt-0.5 h-4 w-4 shrink-0 text-cinnamon" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">Accommodation Level</dt>
                  <dd className="text-sm font-semibold text-ink">
                    {ACCOMMODATION_LABELS[inquiry.accommodationTier]}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Car className="mt-0.5 h-4 w-4 shrink-0 text-ocean" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">Transport Preference</dt>
                  <dd className="text-sm font-semibold text-ink">
                    {TRANSPORT_LABELS[inquiry.transportType]}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-tea" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">Estimated Budget</dt>
                  <dd className="text-sm font-semibold text-ink">{inquiry.budgetRange}</dd>
                </div>
              </div>
            </dl>

            {inquiry.destinations.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-medium text-ink-muted">Selected Destinations</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {inquiry.destinations.map((dest) => (
                    <span
                      key={dest}
                      className="rounded-full bg-ocean/10 px-3 py-1 text-xs font-semibold text-ocean"
                    >
                      {dest}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {inquiry.specialRequests && (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                  Special Requests / Notes from Traveler
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-ink">
                  {inquiry.specialRequests}
                </p>
              </div>
            )}
          </section>

          {/* Reply Composer */}
          <section className="rounded-2xl border border-border-warm bg-white p-5 shadow-2xs sm:p-6">
            <h2 className="font-display text-xl font-semibold text-ink">
              Respond to Traveler
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Choose a template, customize your reply, then open WhatsApp/Email or log a note directly.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {REPLY_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl.id)}
                  className="min-h-[36px] rounded-full border border-border-warm bg-sand px-3.5 text-xs font-semibold text-ocean hover:bg-ocean hover:text-white cursor-pointer transition"
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="reply-subject" className="block text-xs font-medium text-ink-muted">
                  Email Subject
                </label>
                <input
                  id="reply-subject"
                  type="text"
                  value={replySubject}
                  onChange={(e) => setReplySubject(e.target.value)}
                  className="mt-1 w-full min-h-[42px] rounded-xl border border-border-warm bg-white px-3.5 text-sm text-ink focus:border-ocean focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="reply-message" className="block text-xs font-medium text-ink-muted">
                  Message Draft
                </label>
                <textarea
                  id="reply-message"
                  rows={6}
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-warm bg-white px-3.5 py-3 text-sm text-ink focus:border-ocean focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={sendingReply}
                  onClick={() =>
                    logAndSendReply("whatsapp", {
                      openExternal: true,
                      newStatus: status === "new" ? "in_review" : status,
                    })
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-tea px-5 text-xs font-semibold text-white hover:bg-tea/90 cursor-pointer disabled:opacity-60"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Send via WhatsApp &amp; Log
                </button>

                {emailApiConfigured ? (
                  <button
                    type="button"
                    disabled={sendingReply}
                    onClick={() =>
                      logAndSendReply("email", {
                        sendEmailNow: true,
                        newStatus: quotedAmount ? "quoted" : "in_review",
                      })
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ocean px-5 text-xs font-semibold text-white hover:bg-ocean-dark cursor-pointer disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send Email Directly
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={sendingReply}
                    onClick={() =>
                      logAndSendReply("email", {
                        openExternal: true,
                        newStatus: quotedAmount ? "quoted" : "in_review",
                      })
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ocean px-5 text-xs font-semibold text-white hover:bg-ocean-dark cursor-pointer disabled:opacity-60"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Open Email &amp; Log
                  </button>
                )}

                <button
                  type="button"
                  disabled={sendingReply}
                  onClick={() => logAndSendReply("note")}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-warm bg-sand px-5 text-xs font-semibold text-ink hover:bg-sand-deep cursor-pointer disabled:opacity-60"
                >
                  {sendingReply ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  Log Internal Note
                </button>
              </div>
            </div>
          </section>

          {/* Reply Timeline */}
          <section className="rounded-2xl border border-border-warm bg-white p-5 shadow-2xs sm:p-6">
            <h2 className="font-display text-xl font-semibold text-ink">
              Response History ({inquiry.replies.length})
            </h2>
            {inquiry.replies.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">
                No replies logged yet. Use the composer above to contact the traveler.
              </p>
            ) : (
              <ol className="mt-4 space-y-3">
                {inquiry.replies.map((r) => (
                  <li
                    key={r.id}
                    className="rounded-xl border border-border-warm/80 bg-sand/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold uppercase tracking-wider text-ocean">
                        {r.channel}
                        {r.sentViaApi ? " • Sent via API" : ""}
                      </span>
                      <span className="text-ink-muted">
                        {new Date(r.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {r.quotedAmount && (
                      <p className="mt-1 text-xs font-semibold text-tea">
                        Quote referenced: {r.quotedAmount}
                      </p>
                    )}
                    <p className="mt-2 whitespace-pre-wrap text-sm text-ink">
                      {r.message}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Status & Quote Manager */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-border-warm bg-white p-5 shadow-2xs sm:p-6">
            <h2 className="font-display text-xl font-semibold text-ink">
              Status &amp; Quote
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="inq-status" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Booking Status
                </label>
                <select
                  id="inq-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as InquiryStatus)}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-border-warm bg-white px-3.5 text-sm font-semibold text-ink focus:border-ocean focus:outline-none"
                >
                  {INQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="inq-quote" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Quoted Amount
                </label>
                <input
                  id="inq-quote"
                  type="text"
                  placeholder={inquiry.currency === "LKR" ? "e.g., LKR 74,000" : "e.g., USD 1,450"}
                  value={quotedAmount}
                  onChange={(e) => setQuotedAmount(e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-border-warm bg-white px-3.5 text-sm text-ink focus:border-ocean focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="inq-notes" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Internal Agency Notes
                </label>
                <textarea
                  id="inq-notes"
                  rows={5}
                  placeholder="Driver assignment, hotel check status, flight number…"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border-warm bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ocean focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={saveMeta}
                disabled={savingMeta}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-cinnamon px-6 text-sm font-semibold text-white transition hover:bg-cinnamon-dark cursor-pointer disabled:opacity-60"
              >
                {savingMeta ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : metaSaved ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                {metaSaved ? "Saved!" : "Save Status & Notes"}
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Native Delete Confirmation Dialog */}
      <dialog
        ref={deleteDialogRef}
        className="m-auto w-[92vw] max-w-md rounded-2xl border border-border-warm bg-white p-6 shadow-2xl backdrop:bg-black/45"
      >
        <h3 className="font-display text-xl font-semibold text-ink">
          Delete {inquiry.referenceCode}?
        </h3>
        <p className="mt-2 text-sm text-ink-muted">
          This permanently removes {inquiry.fullName}&apos;s inquiry and its reply history. This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => deleteDialogRef.current?.close()}
            className="min-h-[42px] rounded-full border border-border-warm px-5 text-sm font-semibold text-ink hover:bg-sand cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            className="min-h-[42px] rounded-full bg-red-600 px-5 text-sm font-semibold text-white hover:bg-red-700 cursor-pointer"
          >
            Delete Permanently
          </button>
        </div>
      </dialog>
    </div>
  );
}
