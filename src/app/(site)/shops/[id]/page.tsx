import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChatButton } from "@/components/chat-button";
import { Avatar } from "@/components/picture";
import { ProductGrid } from "@/components/product-card";
import { Badge, Empty } from "@/components/ui";
import { getFavoriteIds, getMenu, viewerOf } from "@/lib/data";
import { getProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ id: string }> };

async function getShop(params: Props["params"]) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("shops").select("*").eq("id", id).eq("is_approved", true).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const shop = await getShop(params);
  return shop ? { title: shop.name, description: shop.description } : { title: "Shop not found" };
}

export default async function ShopPage({ params }: Props) {
  const shop = await getShop(params);
  if (!shop) notFound();
  const [profile, items, favorites] = await Promise.all([getProfile(), getMenu({ shop: shop.id }), getFavoriteIds()]);
  // The sample shops are not real, so nobody would answer a real customer there.
  const isSample = shop.is_demo && !profile?.is_demo;
  return (
    <main>
      <div className="bg-field">
        <div className="page flex flex-wrap items-center gap-5">
          <Avatar path={shop.logo_path} name={shop.name} className="size-20 text-4xl" />
          <div className="flex-1 basis-64">
            <h1>{shop.name}</h1>
            {isSample && <Badge tone="yellow">Sample shop</Badge>}
            <p className="mt-1 max-w-prose">{shop.description}</p>
          </div>
          {profile?.role === "customer" && !isSample && <ChatButton target={{ shopId: shop.id }} label="Message the shop" />}
        </div>
      </div>
      <div className="page">
        {items.length > 0
          ? <ProductGrid items={items} favorites={favorites} viewer={viewerOf(profile)} />
          : <Empty title="The menu is empty" text="This shop has not added any food yet." href="/shops" action="See other shops" />}
      </div>
    </main>
  );
}
