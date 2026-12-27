import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { inquiryInputSchema } from "@/lib/validation";
import { checkRateLimit, getClientIpFromRequest } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIpFromRequest(request);
  const rate = checkRateLimit(`inquiry:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many submissions. Please wait ${rate.retryAfterSec} seconds or message us on WhatsApp.`,
      },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = inquiryInputSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { error: "Please check the highlighted fields.", fieldErrors },
      { status: 400 }
    );
  }

  // Silently ignore bot submissions that fill the hidden honeypot field
  if (parsed.data.company_website && parsed.data.company_website.trim().length > 0) {
    return NextResponse.json(
      {
        ok: true,
        referenceCode: "ST-RECEIVED",
        message: "Thank you — your inquiry has been received.",
      },
      { status: 201 }
    );
  }

  try {
    const { company_website: _hp, ...inquiryData } = parsed.data;
    void _hp;
    const repo = await getRepository();
    const created = await repo.create(inquiryData);

    return NextResponse.json(
      {
        ok: true,
        id: created.id,
        referenceCode: created.referenceCode,
        inquiry: {
          referenceCode: created.referenceCode,
          fullName: created.fullName,
          email: created.email,
          travelerType: created.travelerType,
          tourTitle: created.tourTitle,
          preferredContact: created.preferredContact,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Failed to create inquiry:", err);
    return NextResponse.json(
      { error: "Unable to save your inquiry right now. Please try again or reach us on WhatsApp." },
      { status: 500 }
    );
  }
}
