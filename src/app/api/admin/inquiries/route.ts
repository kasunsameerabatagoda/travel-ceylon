import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getRepository } from "@/lib/db";
import { INQUIRY_STATUSES, TRAVELER_TYPES, type InquiryStatus, type TravelerType } from "@/lib/validation";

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
  const [inquiries, stats] = await Promise.all([
    repo.list({ status, travelerType, search }),
    repo.getStats(),
  ]);

  return NextResponse.json({ inquiries, stats });
}
