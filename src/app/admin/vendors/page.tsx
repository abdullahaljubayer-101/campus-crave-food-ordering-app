import Link from "next/link";
import { ApproveButton } from "@/components/admin-forms";
import { Avatar } from "@/components/picture";
import { SearchBox } from "@/components/search-box";
import { Badge, PageTitle } from "@/components/ui";
import { readSearch, toPattern, type SearchParams } from "@/lib/search";
import { requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Vendors" };

export default async function VendorsPage({ searchParams }: { searchParams: SearchParams }) {
  const me = await requireRole("admin");
  const search = await readSearch(searchParams);
  const supabase = await createClient();
  const { data: shops } = await supabase.from("shops").select("*, profiles(full_name, email, phone)")
    .ilike("name", toPattern(search)).order("is_approved").order("name");
  return (
    <>
      <PageTitle title="Vendors"><SearchBox action="/admin/vendors" label="Search by shop" value={search} /></PageTitle>
      <table className="table">
        <thead><tr><th>Shop</th><th>Owner</th><th>Email</th><th>Phone</th><th>Status</th><th><span className="sr-only">Change</span></th></tr></thead>
        <tbody>
          {shops?.map((shop) => (
            <tr key={shop.id}>
              <td><span className="flex items-center gap-3"><Avatar path={shop.logo_path} name={shop.name} /><Link href={`/admin/vendors/${shop.id}`} className="link">{shop.name}</Link>{shop.is_demo && !me.is_demo && <Badge>Sample</Badge>}</span></td>
              <td data-label="Owner">{shop.profiles?.full_name}</td>
              <td data-label="Email" className="break-all">{shop.profiles?.email}</td>
              <td data-label="Phone">{shop.profiles?.phone ?? "None"}</td>
              <td data-label="Status">{shop.is_approved ? <Badge tone="green">Open</Badge> : <Badge tone="yellow">Not open</Badge>}</td>
              <td><ApproveButton shopId={shop.id} name={shop.name} isApproved={shop.is_approved} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!shops?.length && <p className="py-6 text-muted">No shop found.</p>}
    </>
  );
}
