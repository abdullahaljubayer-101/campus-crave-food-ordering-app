import Link from "next/link";
import { LoanHistory } from "@/components/loan-history";
import { Empty, Figure, PageTitle } from "@/components/ui";
import { taka } from "@/lib/format";
import { requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Pay later" };

export default async function LoanPage() {
  const me = await requireRole("customer");
  const supabase = await createClient();
  const { data: entries } = await supabase.from("loan_entries").select("*").eq("customer_id", me.id).order("created_at", { ascending: false });
  const balance = entries?.reduce((sum, entry) => sum + entry.amount, 0) ?? 0;

  return (
    <main className="page max-w-3xl">
      <PageTitle title="Pay later" text="Eat now and pay the canteen office back when you can." />
      {!me.loan_enabled && !entries?.length ? (
        <Empty title="Pay later is off" text="An admin can turn it on for you and set a limit. Until then you can order with cash." href="/" action="See the menu" />
      ) : (
        <div className="grid gap-8">
          <div className="grid gap-3 sm:grid-cols-3">
            <Figure label="You owe" value={taka(balance)} />
            <Figure label="Your limit" value={taka(me.loan_enabled ? me.loan_limit : 0)} />
            <Figure label="Left to use" value={taka(me.loan_enabled ? Math.max(me.loan_limit - balance, 0) : 0)} />
          </div>
          <section><h2 className="mb-3">History</h2><LoanHistory entries={entries ?? []} linkOrders /></section>
          <p className="text-muted">Pay back in cash at the canteen office. An admin records it here. <Link href="/orders" className="link">See your orders</Link></p>
        </div>
      )}
    </main>
  );
}
