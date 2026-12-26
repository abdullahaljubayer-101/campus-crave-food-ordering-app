import { formatDateTime, taka } from "@/lib/format";
import type { OrderWithItems } from "@/lib/data";
import { ChatButton } from "./chat-button";
import { StaffOrderButtons } from "./order-buttons";
import { StatusBadge } from "./ui";

/** Open orders as cards, the way a kitchen reads them. */
export function OrderCards({ orders, showShop = false }: { orders: OrderWithItems[]; showShop?: boolean }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {orders.map((order) => (
        <li key={order.id} className="panel flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3"><h3 className="text-xl">#{order.id}</h3><StatusBadge status={order.status} /></div>
          <p>
            <strong>{order.customer_name}</strong>
            {order.customer_phone && <> <a href={`tel:${order.customer_phone}`} className="link">{order.customer_phone}</a></>}
            <span className="block text-muted">{showShop && `${order.shop_name}, `}{formatDateTime(order.created_at)}</span>
          </p>
          <ul className="border-y border-line py-3 text-lg">
            {order.order_items.map((item) => <li key={item.id}><strong className="tabular-nums">{item.quantity} ×</strong> {item.name}</li>)}
          </ul>
          {order.note && <p className="rounded-xl bg-[#fdf0cc] px-3.5 py-2 text-[#5a3b00]">{order.note}</p>}
          <p className="mb-1 flex justify-between"><span>{order.payment === "loan" ? "Pay later" : "Cash"}</span><strong className="tabular-nums">{taka(order.total)}</strong></p>
          <div className="mt-auto flex flex-wrap gap-2">
            <StaffOrderButtons id={order.id} status={order.status} />
            {!showShop && <ChatButton target={{ orderId: order.id }} label="Message" />}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function OrderTable({ orders, showShop = false }: { orders: OrderWithItems[]; showShop?: boolean }) {
  return (
    <table className="table">
      <thead><tr><th>Order</th><th>Customer</th>{showShop && <th>Shop</th>}<th>Food</th><th>Status</th><th className="number">Total</th></tr></thead>
      <tbody>
        {orders.map((order) => (
          <tr key={order.id}>
            <td data-label="Order"><span><strong>#{order.id}</strong><span className="block whitespace-nowrap text-muted">{formatDateTime(order.created_at)}</span></span></td>
            <td data-label="Customer">{order.customer_name}</td>
            {showShop && <td data-label="Shop">{order.shop_name}</td>}
            <td data-label="Food">{order.order_items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}</td>
            <td data-label="Status"><StatusBadge status={order.status} /></td>
            <td data-label="Total" className="number">{taka(order.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Open and finished orders on one page. Vendors and admins use it. */
export function StaffOrders({ open, past, showShop }: { open: OrderWithItems[]; past: OrderWithItems[]; showShop?: boolean }) {
  return (
    <div className="grid gap-10">
      <section>
        <h2 className="mb-4">Open</h2>
        {open.length > 0 ? <OrderCards orders={open} showShop={showShop} /> : <p className="rounded-2xl bg-field p-5">No open orders. New ones show up here by themselves.</p>}
      </section>
      <section>
        <h2 className="mb-2">Finished</h2>
        {past.length > 0 ? <OrderTable orders={past} showShop={showShop} /> : <p className="text-muted">Nothing here yet.</p>}
      </section>
    </div>
  );
}
