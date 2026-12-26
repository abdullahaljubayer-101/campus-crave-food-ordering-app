import Link from "next/link";
import { ApproveButton } from "@/components/admin-forms";
import { SalesChart } from "@/components/sales-chart";
import { Figure, PageTitle } from "@/components/ui";
import { requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Overview" };

export default async function AdminPage() {
  const me = await requireRole("admin");
  const supabase = await createClient();
  const count = { count: "exact", head: true } as const;
  const [customers, orders, open, { data: shops }, { data: days }] = await Promise.all([
    supabase.from("profiles").select("id", count).eq("role", "customer"),
    supabase.from("orders").select("id", count),
    supabase.from("orders").select("id", count).in("status", ["placed", "preparing", "ready"]),
    supabase.from("shops").select("id, name, description, is_approved").eq("is_demo", me.is_demo),
    supabase.rpc("daily_sales", { p_days: 14 }),
  ]);
  const waiting = shops?.filter((shop) => !shop.is_approved) ?? [];
  return (
    <>
      <PageTitle title="Overview" />
      <div className="grid gap-8">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Figure label="Open orders" value={String(open.count ?? 0)} href="/admin/orders" />
          <Figure label="All orders" value={String(orders.count ?? 0)} href="/admin/orders" />
          <Figure label="Customers" value={String(customers.count ?? 0)} href="/admin/customers" />
          <Figure label="Vendors" value={String(shops?.length ?? 0)} href="/admin/vendors" />
        </div>
        {waiting.length > 0 && (
          <section>
            <h2 className="mb-3">Waiting for your approval</h2>
            <ul className="grid gap-3">
              {waiting.map((shop) => (
                <li key={shop.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#fdf0cc] px-5 py-4">
                  <span><Link href={`/admin/vendors/${shop.id}`} className="link">{shop.name}</Link><span className="block">{shop.description}</span></span>
                  <ApproveButton shopId={shop.id} name={shop.name} isApproved={false} />
                </li>
              ))}
            </ul>
          </section>
        )}
        <SalesChart days={days ?? []} />
      </div>
    </>
  );
}
