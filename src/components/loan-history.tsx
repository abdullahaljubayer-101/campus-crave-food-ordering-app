import Link from "next/link";
import { formatDateTime, taka } from "@/lib/format";
import type { Tables } from "@/lib/supabase/types";

const labels = { order: "Order", refund: "Cancelled order", repayment: "Paid back" };

export function LoanHistory({ entries, linkOrders = false }: { entries: Tables<"loan_entries">[]; linkOrders?: boolean }) {
  if (entries.length === 0) return <p className="text-muted">Nothing here yet.</p>;
  return (
    <ul className="divide-y divide-line">
      {entries.map((entry) => (
        <li key={entry.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-3">
          <span>
            <strong>{labels[entry.kind]}</strong>{" "}
            {entry.order_id && (linkOrders
              ? <Link href={`/orders/${entry.order_id}`} className="link">#{entry.order_id}</Link>
              : <span>#{entry.order_id}</span>)}
            <span className="block text-muted">{formatDateTime(entry.created_at)}</span>
          </span>
          <span className={`text-lg font-bold tabular-nums ${entry.amount < 0 ? "text-leaf" : ""}`}>
            {entry.amount < 0 ? "−" : "+"}{taka(Math.abs(entry.amount))}
          </span>
        </li>
      ))}
    </ul>
  );
}
