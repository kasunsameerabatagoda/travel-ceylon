import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getRepository } from "@/lib/db";
import { AdminInquiryDetailClient } from "@/components/AdminInquiryDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminInquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const repo = await getRepository();
  const detail = await repo.getById(numericId);
  if (!detail) {
    notFound();
  }

  const emailApiConfigured = Boolean(
    process.env.RESEND_API_KEY?.trim() && process.env.RESEND_FROM_EMAIL?.trim()
  );

  return (
    <AdminInquiryDetailClient
      initialInquiry={detail}
      emailApiConfigured={emailApiConfigured}
    />
  );
}
