import Link from "next/link";
import { DishArt } from "@/components/dish-art";
import { Avatar, Picture } from "@/components/picture";
import { Empty, PageTitle } from "@/components/ui";
import { getMenu } from "@/lib/data";
import { plural } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Shops" };

export default async function ShopsPage() {
  const supabase = await createClient();
  const [{ data: shops }, menu] = await Promise.all([
    supabase.from("shops").select("*").eq("is_approved", true).order("name"), getMenu(),
  ]);
  return (
    <main className="page">
      <PageTitle title="Shops on campus" text="Pick a shop to see everything it cooks." />
      {!shops?.length && <Empty title="No shops yet" text="New shops appear here after an admin approves them." />}
      <ul className="grid gap-6 md:grid-cols-2">
        {shops?.map((shop) => {
          const items = menu.filter((item) => item.shop_id === shop.id);
          return (
            <li key={shop.id}>
              <Link href={`/shops/${shop.id}`} className="group block overflow-hidden rounded-3xl bg-field hover:bg-leaf-soft">
                <span className="grid grid-cols-4" aria-hidden="true">
                  {items.length === 0 && <DishArt name="plate" className="col-span-4 h-28 w-full" />}
                  {items.slice(0, 4).map((item) => (
                    <Picture key={item.id} path={item.image_path} art={item.art} name="" className="aspect-square w-full" />
                  ))}
                </span>
                <span className="flex gap-4 p-5">
                  <Avatar path={shop.logo_path} name={shop.name} className="size-13 text-2xl" />
                  <span>
                    <h2 className="group-hover:underline">{shop.name}</h2>
                    <span className="block">{shop.description}</span>
                    <span className="text-muted">{plural(items.length, "item")} on the menu</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
