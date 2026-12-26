import Link from "next/link";
import { notFound } from "next/navigation";
import { LoanForm, RepaymentForm } from "@/components/admin-forms";
import { LoanHistory } from "@/components/loan-history";
import { Avatar } from "@/components/picture";
import { OrderTable } from "@/components/staff-orders";
import { getOrders } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { uuid } from "@/lib/validation";

export const metadata = { title: "Customer" };

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("admin");
  const { id } = await params;
  if (!uuid.safeParse(id).success) notFound();
  const supabase = await createClient();
  const [{ data: person }, orders, { data: entries }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", id).eq("role", "customer").maybeSingle(),
    getOrders({ customer: id, limit: 30 }),
    supabase.from("loan_entries").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
  ]);
  if (!person) notFound();
  const balance = entries?.reduce((sum, entry) => sum + entry.amount, 0) ?? 0;
  return (
    <div className="grid gap-9">
      <div>
        <Link href="/admin/customers" className="link">All customers</Link>
        <div className="mt-4 flex flex-wrap items-center gap-5">
          <Avatar path={person.avatar_path} name={person.full_name} className="size-18 text-3xl" />
          <div>
            <h1>{person.full_name}</h1>
            <p className="break-words text-muted">{person.email}{person.phone && `, ${person.phone}`}, joined {formatDate(person.created_at)}</p>
          </div>
        </div>
      </div>
      <div className="grid items-start gap-5 md:grid-cols-2">
        <LoanForm customerId={person.id} isEnabled={person.loan_enabled} limit={person.loan_limit} />
        <RepaymentForm customerId={person.id} balance={balance} />
      </div>
      <section><h2 className="mb-2">Pay later history</h2><LoanHistory entries={entries ?? []} /></section>
      <section>
        <h2 className="mb-2">Orders</h2>
        {orders.length > 0 ? <OrderTable orders={orders} showShop /> : <p className="text-muted">No orders yet.</p>}
      </section>
    </div>
  );
}
