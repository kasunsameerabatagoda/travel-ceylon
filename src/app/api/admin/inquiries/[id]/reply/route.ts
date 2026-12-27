import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getRepository } from "@/lib/db";
import { adminReplySchema } from "@/lib/validation";
import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

async function trySendResendEmail(params: {
  to: string;
  subject: string;
  body: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !from) return false;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        text: params.body,
      }),
    });
    return res.ok;
  } catch (err) {
    console.error("Resend email dispatch failed:", err);
    return false;
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = adminReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid reply payload." },
      { status: 400 }
    );
  }

  const repo = await getRepository();
  const inquiry = await repo.getById(numericId);
  if (!inquiry) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }

  let sentViaApi = false;
  if (parsed.data.channel === "email" && parsed.data.sendEmailNow) {
    sentViaApi = await trySendResendEmail({
      to: inquiry.email,
      subject:
        parsed.data.subject?.trim() ||
        `Regarding your ${siteConfig.brandName} inquiry (${inquiry.referenceCode})`,
      body: parsed.data.message,
    });
  }

  const reply = await repo.addReply(numericId, {
    channel: parsed.data.channel,
    message: parsed.data.message,
    quotedAmount: parsed.data.quotedAmount ?? null,
    sentViaApi,
    adminEmail: session.email,
    newStatus: parsed.data.newStatus,
  });

  const updated = await repo.getById(numericId);
  return NextResponse.json({ ok: true, reply, inquiry: updated, sentViaApi }, { status: 201 });
}
