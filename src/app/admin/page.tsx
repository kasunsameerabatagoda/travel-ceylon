import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getRepository } from "@/lib/db";
import { AdminInboxClient } from "@/components/AdminInboxClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const repo = await getRepository();
  const [inquiries, stats] = await Promise.all([repo.list(), repo.getStats()]);

  return (
    <AdminInboxClient initialInquiries={inquiries} initialStats={stats} />
  );
}
