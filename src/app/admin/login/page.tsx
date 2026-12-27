import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const showDevHint =
    process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD_HASH;

  return (
    <div className="mx-auto max-w-md py-10 sm:py-16">
      <AdminLoginForm showDevHint={showDevHint} />
    </div>
  );
}
