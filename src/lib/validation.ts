import { z } from "zod";

export const TRAVELER_TYPES = ["foreign", "local"] as const;
export type TravelerType = (typeof TRAVELER_TYPES)[number];

export const PREFERRED_CONTACTS = ["whatsapp", "email", "phone"] as const;
export type PreferredContact = (typeof PREFERRED_CONTACTS)[number];

export const ACCOMMODATION_TIERS = [
  "budget",
  "midrange",
  "boutique",
  "luxury",
] as const;
export type AccommodationTier = (typeof ACCOMMODATION_TIERS)[number];

export const TRANSPORT_TYPES = [
  "car_driver",
  "van_driver",
  "chauffeur_guide",
  "self_arrange",
] as const;
export type TransportType = (typeof TRANSPORT_TYPES)[number];

export const INQUIRY_STATUSES = [
  "new",
  "in_review",
  "quoted",
  "confirmed",
  "closed",
] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const REPLY_CHANNELS = ["whatsapp", "email", "phone", "note"] as const;
export type ReplyChannel = (typeof REPLY_CHANNELS)[number];

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  in_review: "In Review",
  quoted: "Quoted",
  confirmed: "Confirmed",
  closed: "Closed",
};

export const ACCOMMODATION_LABELS: Record<AccommodationTier, string> = {
  budget: "Budget / Guesthouse",
  midrange: "3-Star Comfort",
  boutique: "Boutique / 4-Star",
  luxury: "5-Star Luxury",
};

export const TRANSPORT_LABELS: Record<TransportType, string> = {
  car_driver: "Private A/C Car + Driver",
  van_driver: "Private A/C Van + Driver",
  chauffeur_guide: "Licensed Chauffeur-Guide",
  self_arrange: "Transport Not Required",
};

export const BUDGET_RANGES_USD = [
  "Under USD 500",
  "USD 500 – 1,000",
  "USD 1,000 – 2,000",
  "USD 2,000 – 3,500",
  "USD 3,500+",
] as const;

export const BUDGET_RANGES_LKR = [
  "Under LKR 50,000",
  "LKR 50,000 – 100,000",
  "LKR 100,000 – 200,000",
  "LKR 200,000 – 400,000",
  "LKR 400,000+",
] as const;

const isoDateOptional = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), {
    message: "Please enter a valid date (YYYY-MM-DD).",
  });

export const inquiryInputSchema = z
  .object({
    travelerType: z.enum(TRAVELER_TYPES),
    fullName: z
      .string()
      .trim()
      .min(2, "Please enter your full name.")
      .max(120, "Name is too long."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address.")
      .max(180),
    phoneWhatsapp: z
      .string()
      .trim()
      .min(7, "Please enter a valid phone or WhatsApp number with country code.")
      .max(40, "Phone number is too long.")
      .refine((v) => /^[+\d][\d\s\-()]{6,}$/.test(v), {
        message: "Use digits and optional + country code.",
      }),
    country: z
      .string()
      .trim()
      .min(2, "Please enter your country.")
      .max(80),
    preferredContact: z.enum(PREFERRED_CONTACTS),
    tourSlug: z
      .string()
      .trim()
      .max(100)
      .optional()
      .nullable()
      .transform((v) => (v && v.length > 0 ? v : null)),
    tourTitle: z
      .string()
      .trim()
      .max(160)
      .optional()
      .nullable()
      .transform((v) => (v && v.length > 0 ? v : null)),
    arrivalDate: isoDateOptional,
    departureDate: isoDateOptional,
    flexibleMonth: z
      .string()
      .trim()
      .max(80)
      .optional()
      .nullable()
      .transform((v) => (v && v.length > 0 ? v : null)),
    adults: z.coerce
      .number()
      .int()
      .min(1, "At least 1 adult is required.")
      .max(30, "For groups over 30, mention the exact count in special requests."),
    children: z.coerce
      .number()
      .int()
      .min(0, "Cannot be negative.")
      .max(20, "For more than 20 children, please add details below.")
      .default(0),
    pickupLocation: z
      .string()
      .trim()
      .min(2, "Please enter a pickup location or airport.")
      .max(120),
    accommodationTier: z.enum(ACCOMMODATION_TIERS),
    transportType: z.enum(TRANSPORT_TYPES),
    destinations: z
      .array(z.string().trim().min(1).max(60))
      .max(12)
      .default([]),
    budgetRange: z
      .string()
      .trim()
      .min(2, "Please select an estimated budget range.")
      .max(80),
    currency: z.enum(["USD", "LKR"]).default("USD"),
    specialRequests: z
      .string()
      .trim()
      .max(2000, "Special requests must be under 2,000 characters.")
      .optional()
      .nullable()
      .transform((v) => (v && v.length > 0 ? v : null)),
    sourcePage: z
      .string()
      .trim()
      .max(200)
      .optional()
      .nullable()
      .transform((v) => (v && v.length > 0 ? v : null)),
    // Honeypot anti-spam field — real users never fill this
    company_website: z.string().optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (
      data.arrivalDate &&
      data.departureDate &&
      data.departureDate < data.arrivalDate
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["departureDate"],
        message: "Departure date must be on or after the arrival date.",
      });
    }
    if (!data.arrivalDate && !data.flexibleMonth) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["arrivalDate"],
        message: "Choose an arrival date or tell us your preferred travel month.",
      });
    }
  });

export type InquiryInput = z.infer<typeof inquiryInputSchema>;

export const adminUpdateSchema = z
  .object({
    status: z.enum(INQUIRY_STATUSES).optional(),
    quotedAmount: z
      .string()
      .trim()
      .max(80)
      .nullable()
      .optional(),
    adminNotes: z
      .string()
      .trim()
      .max(4000)
      .nullable()
      .optional(),
  })
  .refine(
    (d) =>
      d.status !== undefined ||
      d.quotedAmount !== undefined ||
      d.adminNotes !== undefined,
    { message: "Provide at least one field to update." }
  );

export type AdminUpdateInput = z.infer<typeof adminUpdateSchema>;

export const adminReplySchema = z.object({
  channel: z.enum(REPLY_CHANNELS),
  message: z
    .string()
    .trim()
    .min(2, "Please write a reply message or note.")
    .max(5000),
  quotedAmount: z
    .string()
    .trim()
    .max(80)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  newStatus: z.enum(INQUIRY_STATUSES).optional(),
  sendEmailNow: z.boolean().optional().default(false),
  subject: z.string().trim().max(200).optional(),
});

export type AdminReplyInput = z.infer<typeof adminReplySchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid admin email."),
  password: z.string().min(1, "Enter your password.").max(200),
});

export function formatReferenceCode(
  seq: number,
  year: number = new Date().getUTCFullYear()
): string {
  return `ST-${year}-${String(seq).padStart(4, "0")}`;
}

export function formatDatesSummary(inq: {
  arrivalDate: string | null;
  departureDate: string | null;
  flexibleMonth: string | null;
}): string {
  if (inq.arrivalDate && inq.departureDate) {
    return `${inq.arrivalDate} → ${inq.departureDate}`;
  }
  if (inq.arrivalDate) {
    return `From ${inq.arrivalDate}`;
  }
  if (inq.flexibleMonth) {
    return `Flexible (${inq.flexibleMonth})`;
  }
  return "Flexible dates";
}

export function formatTravelersSummary(adults: number, children: number): string {
  const adultPart = `${adults} ${adults === 1 ? "Adult" : "Adults"}`;
  if (!children) return adultPart;
  return `${adultPart}, ${children} ${children === 1 ? "Child" : "Children"}`;
}
