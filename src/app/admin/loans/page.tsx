import Link from "next/link";
import { Empty, Figure, PageTitle } from "@/components/ui";
import { taka } from "@/lib/format";
import { requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Pay later" };

export default async function LoansPage() {
  await requireRole("admin");
  const supabase = await createClient();
  const [{ data: people }, { data: balances }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, phone, loan_enabled, loan_limit").eq("role", "customer").order("full_name"),
    supabase.from("loan_balances").select("*"),
  ]);
  const owed = new Map(balances?.map((row) => [row.customer_id, row.balance ?? 0]));
  // Someone whose loan was turned off can still owe money.
  const rows = (people ?? [])
    .map((person) => ({ ...person, balance: owed.get(person.id) ?? 0 }))
    .filter((person) => person.loan_enabled || person.balance > 0)
    .sort((a, b) => b.balance - a.balance);
  return (
    <>
      <PageTitle title="Pay later" text="Who can eat now, and who still has to pay. Open a person to change the limit or save a payment." />
      {rows.length === 0 ? <Empty title="Nobody uses it yet" text="Open a customer to turn it on and set a limit." href="/admin/customers" action="See customers" /> : (
        <div className="grid gap-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <Figure label="Still to be paid" value={taka(rows.reduce((sum, row) => sum + row.balance, 0))} />
            <Figure label="People who can pay later" value={String(rows.filter((row) => row.loan_enabled).length)} />
          </div>
          <table className="table">
            <thead><tr><th>Name</th><th>Phone</th><th className="number">Owes</th><th className="number">Limit</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td data-label="Name"><Link href={`/admin/customers/${row.id}`} className="link">{row.full_name}</Link></td>
                  <td data-label="Phone">{row.phone ?? "None"}</td>
                  <td data-label="Owes" className="number"><strong>{taka(row.balance)}</strong></td>
                  <td data-label="Limit" className="number">{row.loan_enabled ? taka(row.loan_limit) : "Off"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
