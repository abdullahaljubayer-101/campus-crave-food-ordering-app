"use client";

import { setOrderStatus } from "@/lib/actions/orders";
import type { OrderStatus } from "@/lib/format";
import { ActionButton } from "./form";

const steps: Partial<Record<OrderStatus, { next: "preparing" | "ready" | "collected"; label: string }>> = {
  placed: { next: "preparing", label: "Start cooking" },
  preparing: { next: "ready", label: "Mark as ready" },
  ready: { next: "collected", label: "Mark as collected" },
};

/** The next step for the shop, and a cancel button while that still makes sense. */
export function StaffOrderButtons({ id, status }: { id: number; status: OrderStatus }) {
  const step = steps[status];
  if (!step) return null;
  return (
    <div className="flex flex-wrap gap-2">
      <ActionButton action={() => setOrderStatus(id, step.next)} className="button button-main button-small">{step.label}</ActionButton>
      {status !== "ready" && (
        <ActionButton action={() => setOrderStatus(id, "cancelled")} confirm={`Cancel order #${id}?`} className="button button-danger button-small">
          Cancel
        </ActionButton>
      )}
    </div>
  );
}

export function CancelOrder({ id }: { id: number }) {
  return (
    <ActionButton action={() => setOrderStatus(id, "cancelled")} confirm="Cancel this order?" className="button button-danger button-small">
      Cancel order
    </ActionButton>
  );
}
