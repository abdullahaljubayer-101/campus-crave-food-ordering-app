import Link from "next/link";
import { notFound } from "next/navigation";
import { ApproveButton } from "@/components/admin-forms";
import { Avatar } from "@/components/picture";
import { ProductTable } from "@/components/product-table";
import { OrderTable } from "@/components/staff-orders";
import { getOrders, getShopMenu } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Vendor" };

export default async function VendorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireRole("admin");
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const supabase = await createClient();
  const [{ data: shop }, items, orders] = await Promise.all([
    supabase.from("shops").select("*, profiles(full_name, email, phone)").eq("id", id).eq("is_demo", me.is_demo).maybeSingle(),
    getShopMenu(id), getOrders({ shop: id, limit: 30 }),
  ]);
  if (!shop) notFound();
  return (
    <div className="grid gap-9">
      <div>
        <Link href="/admin/vendors" className="link">All vendors</Link>
        <div className="mt-4 flex flex-wrap items-center gap-5">
          <Avatar path={shop.logo_path} name={shop.name} className="size-18 text-3xl" />
          <div className="flex-1 basis-60">
            <h1>{shop.name}</h1>
            <p className="max-w-prose">{shop.description}</p>
            <p className="break-words text-muted">
              {shop.profiles?.full_name}, {shop.profiles?.email}{shop.profiles?.phone && `, ${shop.profiles.phone}`}, joined {formatDate(shop.created_at)}
            </p>
          </div>
          <ApproveButton shopId={shop.id} name={shop.name} isApproved={shop.is_approved} />
        </div>
      </div>
      <section><h2 className="mb-2">Food</h2><ProductTable items={items} /></section>
      <section>
        <h2 className="mb-2">Latest orders</h2>
        {orders.length > 0 ? <OrderTable orders={orders} /> : <p className="text-muted">No orders yet.</p>}
      </section>
    </div>
  );
}
