import { Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChatButton } from "@/components/chat-button";
import { CancelOrder } from "@/components/order-buttons";
import { formatDateTime, statusLabels, taka } from "@/lib/format";
import { requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Order" };

const steps = ["placed", "preparing", "ready", "collected"] as const;
const headlines = {
  placed: "Waiting for the shop",
  preparing: "Your food is being made",
  ready: "Ready to collect",
  collected: "Enjoy your meal",
  cancelled: "This order was cancelled",
};

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireRole("customer");
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const supabase = await createClient();
  const { data: order } = await supabase.from("orders").select("*, order_items(*)").eq("id", id).eq("customer_id", me.id).maybeSingle();
  if (!order) notFound();
  const current = steps.findIndex((step) => step === order.status);

  return (
    <main className="page max-w-3xl">
      <Link href="/orders" className="link">All orders</Link>
      <div className="mt-5 mb-8">
        <h1>{headlines[order.status]}</h1>
        <p className="mt-1 text-muted">Order #{order.id} from {order.shop_name}, {formatDateTime(order.created_at)}</p>
      </div>

      {order.status !== "cancelled" && (
        <ol className="mb-8 grid grid-cols-4 gap-1.5">
          {steps.map((step, index) => (
            <li key={step} aria-current={index === current ? "step" : undefined} className="grid gap-2">
              <span className={`h-2.5 rounded-full ${index <= current ? "bg-leaf" : "bg-line"}`} />
              <span className={`flex items-center gap-1 text-[0.95rem] ${index === current ? "font-bold" : "text-muted"}`}>
                {index < current && <Check className="size-4 shrink-0 max-sm:hidden" aria-label="Done" />}{statusLabels[step]}
              </span>
            </li>
          ))}
        </ol>
      )}

      <section className="panel grid gap-4">
        <ul className="divide-y divide-line">
          {order.order_items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-3 first:pt-0">
              <span>{item.quantity} × <strong>{item.name}</strong></span>
              <span className="flex items-baseline gap-4">
                {order.status === "collected" && item.product_id && (
                  <Link href={`/product/${item.product_id}`} className="link">Review</Link>
                )}
                <span className="tabular-nums">{taka(item.price * item.quantity)}</span>
              </span>
            </li>
          ))}
        </ul>
        {order.note && <p className="rounded-xl bg-field px-4 py-2.5">Your note: {order.note}</p>}
        <p className="flex items-baseline justify-between border-t-2 border-ink pt-4">
          <span>{order.payment === "loan" ? "Pay later" : "Cash when you collect"}</span>
          <strong className="text-2xl tabular-nums">{taka(order.total)}</strong>
        </p>
      </section>
      <div className="mt-5 flex flex-wrap gap-2">
        <ChatButton target={{ orderId: order.id }} label="Message the shop" />
        {order.status === "placed" && <CancelOrder id={order.id} />}
      </div>
    </main>
  );
}
