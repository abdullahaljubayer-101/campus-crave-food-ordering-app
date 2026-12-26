import Link from "next/link";
import { SalesChart } from "@/components/sales-chart";
import { OrderCards } from "@/components/staff-orders";
import { Figure, PageTitle } from "@/components/ui";
import { getOrders, getShopMenu } from "@/lib/data";
import { taka } from "@/lib/format";
import { getMyShop } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Overview" };

export default async function VendorPage() {
  const shop = await getMyShop();
  const supabase = await createClient();
  const [open, { data: days }, items] = await Promise.all([
    getOrders({ shop: shop.id, open: true }), supabase.rpc("daily_sales", { p_days: 14 }), getShopMenu(shop.id),
  ]);
  const today = days?.at(-1);
  const reviewed = items.filter((item) => item.rating_count > 0);
  const reviews = reviewed.reduce((sum, item) => sum + item.rating_count, 0);
  const rating = reviewed.reduce((sum, item) => sum + item.rating_average * item.rating_count, 0) / (reviews || 1);
  return (
    <>
      <PageTitle title="Overview"><Link href="/vendor/products/new" className="button button-main">Add food</Link></PageTitle>
      <div className="grid gap-8">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Figure label="Open orders" value={String(open.length)} href="/vendor/orders" />
          <Figure label="Orders today" value={String(today?.orders ?? 0)} />
          <Figure label="Sales today" value={taka(today?.total ?? 0)} />
          <Figure label={`Rating from ${reviews} reviews`} value={reviews ? rating.toFixed(1) : "None"} href="/vendor/reviews" />
        </div>
        <SalesChart days={days ?? []} />
        {open.length > 0 && (
          <section>
            <div className="mb-4 flex items-baseline justify-between"><h2>Next in line</h2><Link href="/vendor/orders" className="link">All orders</Link></div>
            <OrderCards orders={open.slice(-3).reverse()} />
          </section>
        )}
      </div>
    </>
  );
}
