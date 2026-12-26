import Link from "next/link";
import { Picture } from "@/components/picture";
import { AvailableButton } from "@/components/product-form";
import { Badge, Empty, PageTitle, Rating } from "@/components/ui";
import { getShopMenu } from "@/lib/data";
import { taka } from "@/lib/format";
import { getMyShop } from "@/lib/session";

export const metadata = { title: "Food" };

export default async function VendorProductsPage() {
  const shop = await getMyShop();
  const items = await getShopMenu(shop.id);
  return (
    <>
      <PageTitle title="Food"><Link href="/vendor/products/new" className="button button-main">Add food</Link></PageTitle>
      {items.length === 0 && <Empty title="Your menu is empty" text="Add your first dish. A name, a price and a photo are enough." href="/vendor/products/new" action="Add food" />}
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
            <Picture path={item.image_path} art={item.art} name={item.name} className="size-18 rounded-xl" />
            <div className="flex-1 basis-48">
              <h2 className="flex flex-wrap items-center gap-x-3 text-lg">{item.name}{!item.is_available && <Badge tone="red">Sold out</Badge>}</h2>
              <p className="flex flex-wrap gap-x-4"><strong className="tabular-nums">{taka(item.price)}</strong><Rating average={item.rating_average} count={item.rating_count} /></p>
              <p className="text-muted">{item.categories.join(", ")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <AvailableButton id={item.id} name={item.name} isAvailable={item.is_available} />
              <Link href={`/vendor/products/${item.id}`} className="button button-quiet button-small">Edit<span className="sr-only"> {item.name}</span></Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
