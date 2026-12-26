import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { getUnread } from "@/lib/data";
import { getMyShop, requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export default async function VendorLayout({ children }: { children: ReactNode }) {
  const [profile, shop, unread] = await Promise.all([requireRole("vendor"), getMyShop(), getUnread("shop")]);
  const supabase = await createClient();
  const { count } = await supabase.from("orders").select("id", { count: "exact", head: true }).eq("shop_id", shop.id).eq("status", "placed");
  return (
    <DashboardShell profile={profile} title={shop.name} notifications={unread.notifications} items={[
      { href: "/vendor", label: "Overview", exact: true },
      { href: "/vendor/orders", label: "Orders", count: count ?? 0 },
      { href: "/vendor/products", label: "Food" },
      { href: "/vendor/reviews", label: "Reviews" },
      { href: "/vendor/messages", label: "Messages", count: unread.chats },
      { href: "/vendor/account", label: "Account" },
    ]}>
      {!shop.is_approved && (
        <p className="mb-6 rounded-2xl bg-[#fdf0cc] px-5 py-4 text-[#5a3b00]">
          <strong>Students cannot see your shop yet.</strong> An admin has to approve it. You can already add your food.
        </p>
      )}
      {children}
    </DashboardShell>
  );
}
