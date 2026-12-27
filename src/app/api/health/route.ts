import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const repo = await getRepository();
    const stats = await repo.getStats();
    return NextResponse.json({
      status: "ok",
      database: process.env.DATABASE_URL?.startsWith("postgres") ? "postgresql" : "sqlite",
      totalInquiries: stats.total,
      emailApiConfigured: Boolean(
        process.env.RESEND_API_KEY?.trim() && process.env.RESEND_FROM_EMAIL?.trim()
      ),
    });
  } catch (err) {
    console.error("Health check failed:", err);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
