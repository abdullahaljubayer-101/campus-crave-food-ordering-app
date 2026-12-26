import { ProductForm } from "@/components/product-form";
import { PageTitle } from "@/components/ui";
import { getCategories } from "@/lib/data";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Add food" };

export default async function NewProductPage() {
  const [me, categories] = await Promise.all([requireRole("vendor"), getCategories()]);
  return <><PageTitle title="Add food" /><ProductForm categories={categories} userId={me.id} isDemo={me.is_demo} /></>;
}
