import { siteConfig } from "./site-config";

export function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = sanitizePhoneDigits(phone);
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function buildMailtoUrl(
  email: string,
  subject: string,
  body: string
): string {
  const params = new URLSearchParams({
    subject: subject.trim(),
    body: body.trim(),
  });
  return `mailto:${email.trim()}?${params.toString().replace(/\+/g, "%20")}`;
}

export function buildTelUrl(phone: string): string {
  const cleaned = phone.trim().replace(/[^\d+]/g, "");
  return `tel:${cleaned}`;
}

/**
 * Neutralizes spreadsheet formula injection (CWE-1236) and quotes CSV cells cleanly.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '""';
  let text = String(value).replace(/\r\n|\r|\n/g, " ");
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export interface ReplyTemplate {
  id: string;
  label: string;
  subject: (ctx: TemplateContext) => string;
  body: (ctx: TemplateContext) => string;
}

export interface TemplateContext {
  fullName: string;
  referenceCode: string;
  tourTitle?: string | null;
  datesSummary: string;
  travelersSummary: string;
  quotedAmount?: string | null;
}

export const REPLY_TEMPLATES: ReplyTemplate[] = [
  {
    id: "acknowledge",
    label: "Acknowledge Inquiry",
    subject: (ctx) =>
      `We received your Sri Lanka trip inquiry (${ctx.referenceCode})`,
    body: (ctx) =>
      `Hello ${ctx.fullName},\n\nThank you for contacting ${siteConfig.brandName}! We have received your inquiry (${ctx.referenceCode})${
        ctx.tourTitle ? ` for "${ctx.tourTitle}"` : ""
      } for ${ctx.travelersSummary} (${ctx.datesSummary}).\n\nOur Sri Lanka travel specialist is preparing a personalized itinerary and best quote for you. Feel free to reply here with any extra preferences.\n\nWarm regards,\n${siteConfig.brandName} Team\nWhatsApp: ${siteConfig.contact.phoneDisplay}`,
  },
  {
    id: "send_quote",
    label: "Send Custom Quote",
    subject: (ctx) =>
      `Your personalized Sri Lanka quote — ${ctx.referenceCode}`,
    body: (ctx) =>
      `Hello ${ctx.fullName},\n\nHere is your tailored quote for inquiry ${ctx.referenceCode}${
        ctx.tourTitle ? ` (${ctx.tourTitle})` : ""
      }:\n\n• Travel Dates: ${ctx.datesSummary}\n• Group Size: ${ctx.travelersSummary}\n• Estimated Total: ${
        ctx.quotedAmount || "[Enter quote amount]"
      }\n\nIncludes private A/C vehicle, English-speaking chauffeur guide, fuel, tolls, and hand-picked accommodation options. Let us know if you would like to adjust any stops or hotel categories!\n\nBest regards,\n${siteConfig.brandName} Team`,
  },
  {
    id: "confirm_booking",
    label: "Confirm Booking",
    subject: (ctx) => `Booking Confirmed — ${ctx.referenceCode} | ${siteConfig.brandName}`,
    body: (ctx) =>
      `Hello ${ctx.fullName},\n\nAyubowan! We are delighted to confirm your Sri Lanka journey under reference ${ctx.referenceCode} (${ctx.datesSummary}, ${ctx.travelersSummary}).\n\nWe will share your assigned chauffeur-guide details and hotel vouchers shortly. Please confirm your arrival flight number or pickup landmark when ready.\n\nWe look forward to welcoming you!\n${siteConfig.brandName} Team`,
  },
];
