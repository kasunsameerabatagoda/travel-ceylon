import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getRepository } from "@/lib/db";
import { escapeCsvCell } from "@/lib/communication";
import {
  ACCOMMODATION_LABELS,
  INQUIRY_STATUSES,
  STATUS_LABELS,
  TRANSPORT_LABELS,
  TRAVELER_TYPES,
  type InquiryStatus,
  type TravelerType,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const rawStatus = searchParams.get("status") ?? "all";
  const rawType = searchParams.get("travelerType") ?? "all";
  const search = searchParams.get("search") ?? "";

  const status = INQUIRY_STATUSES.includes(rawStatus as InquiryStatus)
    ? (rawStatus as InquiryStatus)
    : "all";
  const travelerType = TRAVELER_TYPES.includes(rawType as TravelerType)
    ? (rawType as TravelerType)
    : "all";

  const repo = await getRepository();
  const rows = await repo.list({ status, travelerType, search, limit: 1000 });

  const headers = [
    "Reference",
    "Status",
    "Traveler Type",
    "Full Name",
    "Email",
    "Phone / WhatsApp",
    "Country",
    "Preferred Contact",
    "Tour Package",
    "Arrival Date",
    "Departure Date",
    "Flexible Month",
    "Adults",
    "Children",
    "Pickup Location",
    "Accommodation",
    "Transport",
    "Destinations",
    "Budget Range",
    "Currency",
    "Quoted Amount",
    "Special Requests",
    "Admin Notes",
    "Submitted At",
  ];

  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) =>
      [
        r.referenceCode,
        STATUS_LABELS[r.status] ?? r.status,
        r.travelerType === "foreign" ? "Foreign" : "Local",
        r.fullName,
        r.email,
        r.phoneWhatsapp,
        r.country,
        r.preferredContact,
        r.tourTitle ?? "Custom Trip",
        r.arrivalDate ?? "",
        r.departureDate ?? "",
        r.flexibleMonth ?? "",
        r.adults,
        r.children,
        r.pickupLocation,
        ACCOMMODATION_LABELS[r.accommodationTier] ?? r.accommodationTier,
        TRANSPORT_LABELS[r.transportType] ?? r.transportType,
        r.destinations.join("; "),
        r.budgetRange,
        r.currency,
        r.quotedAmount ?? "",
        r.specialRequests ?? "",
        r.adminNotes ?? "",
        r.createdAt,
      ]
        .map(escapeCsvCell)
        .join(",")
    ),
  ];

  const dateTag = new Date().toISOString().slice(0, 10);
  return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="travel-ceylon-inquiries-${dateTag}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
