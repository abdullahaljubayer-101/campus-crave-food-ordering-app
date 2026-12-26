import { notFound } from "next/navigation";
import { ProductForm } from "@/components/product-form";
import { PageTitle } from "@/components/ui";
import { getCategories, getMenuItem } from "@/lib/data";
import { getMyShop, requireRole } from "@/lib/session";

export const metadata = { title: "Edit food" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const [me, shop, categories, product] = await Promise.all([
    requireRole("vendor"), getMyShop(), getCategories(), getMenuItem(Number((await params).id)),
  ]);
  if (!product || product.shop_id !== shop.id) notFound();
  return <><PageTitle title={product.name} /><ProductForm product={product} categories={categories} userId={me.id} isDemo={me.is_demo} /></>;
}
