import Link from "next/link";
import { Avatar } from "@/components/picture";
import { SearchBox } from "@/components/search-box";
import { Badge, PageTitle } from "@/components/ui";
import { formatDate, taka } from "@/lib/format";
import { readSearch, toPattern, type SearchParams } from "@/lib/search";
import { requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: { searchParams: SearchParams }) {
  const me = await requireRole("admin");
  const search = await readSearch(searchParams);
  const supabase = await createClient();
  const { data: people } = await supabase.from("profiles").select("*").eq("role", "customer")
    .ilike("full_name", toPattern(search)).order("created_at", { ascending: false }).limit(200);
  return (
    <>
      <PageTitle title="Customers"><SearchBox action="/admin/customers" label="Search by name" value={search} /></PageTitle>
      <table className="table">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Pay later</th></tr></thead>
        <tbody>
          {people?.map((person) => (
            <tr key={person.id}>
              <td><span className="flex items-center gap-3"><Avatar path={person.avatar_path} name={person.full_name} /><Link href={`/admin/customers/${person.id}`} className="link">{person.full_name}</Link>{person.is_demo && !me.is_demo && <Badge>Sample</Badge>}</span></td>
              <td data-label="Email" className="break-all">{person.email}</td>
              <td data-label="Phone">{person.phone ?? "None"}</td>
              <td data-label="Joined">{formatDate(person.created_at)}</td>
              <td data-label="Pay later">{person.loan_enabled ? <Badge tone="green">Up to {taka(person.loan_limit)}</Badge> : <Badge>Off</Badge>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!people?.length && <p className="py-6 text-muted">Nobody found.</p>}
    </>
  );
}
