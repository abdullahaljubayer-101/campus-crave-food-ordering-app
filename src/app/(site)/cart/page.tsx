import Link from "next/link";
import { Picture } from "@/components/picture";
import { CartQuantity, Checkout } from "@/components/shopping";
import { Empty, PageTitle } from "@/components/ui";
import { getLoanBalance, getMenu } from "@/lib/data";
import { plural, taka } from "@/lib/format";
import { requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Cart" };

export default async function CartPage() {
  const me = await requireRole("customer");
  const supabase = await createClient();
  const { data: cart } = await supabase.from("cart_items").select("product_id, quantity");
  const quantities = new Map(cart?.map((row) => [row.product_id, row.quantity]));
  const [items, balance] = await Promise.all([
    quantities.size ? getMenu({ ids: [...quantities.keys()] }) : [], getLoanBalance(me.id),
  ]);
  if (items.length === 0) {
    return (
      <main className="page">
        <PageTitle title="Your cart" />
        <Empty title="Your cart is empty" text="Add something tasty and it will wait for you here." href="/" action="See the menu" />
      </main>
    );
  }
  const quantity = (id: number) => quantities.get(id) ?? 0;
  const total = items.reduce((sum, item) => sum + item.price * quantity(item.id), 0);
  const shops = [...new Set(items.map((item) => item.shop_name))];

  return (
    <main className="page">
      <PageTitle title="Your cart"
        text={shops.length > 1 ? `Your food comes from ${plural(shops.length, "shop")}, so you will get ${shops.length} orders.` : undefined} />
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="grid gap-8">
          {shops.map((shop) => (
            <section key={shop}>
              <h2 className="border-b-2 border-ink pb-2">{shop}</h2>
              <ul className="divide-y divide-line">
                {items.filter((item) => item.shop_name === shop).map((item) => (
                  <li key={item.id} className="grid grid-cols-[5rem_1fr_auto] gap-x-4 gap-y-2 py-4">
                    <Picture path={item.image_path} art={item.art} name={item.name} className="size-20 rounded-xl" />
                    <div className="grid content-between gap-2">
                      <Link href={`/product/${item.id}`} className="text-lg font-semibold hover:underline">{item.name}</Link>
                      {!item.is_available && <p className="font-semibold text-chilli">Sold out. Remove it to continue.</p>}
                      <CartQuantity productId={item.id} name={item.name} quantity={quantity(item.id)} />
                    </div>
                    <p className="text-lg font-bold tabular-nums">{taka(item.price * quantity(item.id))}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <Checkout total={total} loan={me.loan_enabled ? { left: Math.max(me.loan_limit - balance, 0) } : null} />
      </div>
    </main>
  );
}
