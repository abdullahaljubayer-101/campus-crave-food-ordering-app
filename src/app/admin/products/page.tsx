import { ProductTable } from "@/components/product-table";
import { SearchBox } from "@/components/search-box";
import { PageTitle } from "@/components/ui";
import type { MenuItem } from "@/lib/data";
import { readSearch, toPattern, type SearchParams } from "@/lib/search";
import { requireRole } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Food" };

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const me = await requireRole("admin");
  const search = await readSearch(searchParams);
  const supabase = await createClient();
  const { data } = await supabase.from("menu").select("*").eq("is_sample", me.is_demo)
    .ilike("name", toPattern(search)).order("shop_name").order("id").limit(200);
  return (
    <>
      <PageTitle title="Food"><SearchBox action="/admin/products" label="Search food" value={search} /></PageTitle>
      <ProductTable items={(data ?? []) as MenuItem[]} showShop />
    </>
  );
}
