import Link from "next/link";
import { Empty, PageTitle, StatusBadge } from "@/components/ui";
import { getOrders, type OrderWithItems } from "@/lib/data";
import { formatDateTime, taka } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  const me = await requireRole("customer");
  const orders = await getOrders({ customer: me.id });
  const open = orders.filter((order) => ["placed", "preparing", "ready"].includes(order.status));
  const past = orders.filter((order) => !open.includes(order));
  return (
    <main className="page">
      <PageTitle title="Your orders" />
      {orders.length === 0 && <Empty title="No orders yet" text="Your first order will show up here, live." href="/" action="See the menu" />}
      <div className="grid gap-10">
        {open.length > 0 && <OrderList title="Now" orders={open} />}
        {past.length > 0 && <OrderList title="Earlier" orders={past} />}
      </div>
    </main>
  );
}

function OrderList({ title, orders }: { title: string; orders: OrderWithItems[] }) {
  return (
    <section>
      <h2 className="mb-3">{title}</h2>
      <ul className="grid gap-3">
        {orders.map((order) => (
          <li key={order.id}>
            <Link href={`/orders/${order.id}`} className="grid gap-x-6 gap-y-1 rounded-2xl bg-field p-4 hover:bg-leaf-soft sm:grid-cols-[1fr_auto] sm:px-5">
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <strong className="text-lg">{order.shop_name}</strong><StatusBadge status={order.status} />
              </span>
              <strong className="text-lg tabular-nums sm:text-right">{taka(order.total)}</strong>
              <span>{order.order_items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}</span>
              <span className="text-muted sm:text-right">#{order.id}, {formatDateTime(order.created_at)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
