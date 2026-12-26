import { ProductGrid } from "@/components/product-card";
import { Empty, PageTitle } from "@/components/ui";
import { getFavoriteIds, getMenu } from "@/lib/data";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Favorites" };

export default async function FavoritesPage() {
  await requireRole("customer");
  const favorites = await getFavoriteIds();
  const items = favorites.size ? await getMenu({ ids: [...favorites] }) : [];
  return (
    <main className="page">
      <PageTitle title="Favorites" text="The food you come back for." />
      {items.length > 0
        ? <ProductGrid items={items} favorites={favorites} viewer="customer" />
        : <Empty title="No favorites yet" text="Tap the heart on any food to keep it here." href="/" action="See the menu" />}
    </main>
  );
}
