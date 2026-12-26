import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { getUnread } from "@/lib/data";
import { requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole("admin");
  const supabase = await createClient();
  const [unread, { count }] = await Promise.all([
    getUnread("customer"),
    supabase.from("shops").select("id", { count: "exact", head: true }).eq("is_approved", false).eq("is_demo", profile.is_demo),
  ]);
  return (
    <DashboardShell profile={profile} title="Admin" notifications={unread.notifications} items={[
      { href: "/admin", label: "Overview", exact: true },
      { href: "/admin/orders", label: "Orders" },
      { href: "/admin/customers", label: "Customers" },
      { href: "/admin/loans", label: "Pay later" },
      { href: "/admin/vendors", label: "Vendors", count: count ?? 0 },
      { href: "/admin/products", label: "Food" },
      { href: "/admin/reviews", label: "Reviews" },
      { href: "/admin/account", label: "Account" },
    ]}>
      {children}
    </DashboardShell>
  );
}
