import Link from "next/link";
import type { MenuItem, Viewer } from "@/lib/data";
import { taka } from "@/lib/format";
import { AddToCart, FavoriteButton } from "./shopping";
import { Picture } from "./picture";
import { Rating } from "./ui";

export function ProductCard({ item, isFavorite, viewer }: { item: MenuItem; isFavorite: boolean; viewer: Viewer }) {
  return (
    <article className="relative flex flex-col">
      <Link href={`/product/${item.id}`} className="group flex flex-1 flex-col">
        <span className={`block aspect-square overflow-hidden rounded-2xl ${item.is_available ? "" : "opacity-45 grayscale"}`}>
          <Picture path={item.image_path} art={item.art} name={item.name}
            className="size-full transition-transform duration-300 group-hover:scale-105" />
        </span>
        <span className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3">
          <h2 className="text-lg group-hover:underline">{item.name}</h2>
          <span className="text-lg font-bold whitespace-nowrap tabular-nums">{taka(item.price)}</span>
        </span>
        <span className="mt-0.5 mb-3 flex flex-wrap justify-between gap-x-3 text-muted">
          <span>{item.shop_name}</span>
          <Rating average={item.rating_average} count={item.rating_count} />
        </span>
      </Link>
      {viewer === "customer" && <FavoriteButton productId={item.id} name={item.name} isFavorite={isFavorite} className="absolute top-2.5 right-2.5" />}
      <AddToCart productId={item.id} name={item.name} isAvailable={item.is_available} viewer={viewer} />
    </article>
  );
}

export function ProductGrid({ items, favorites, viewer }: { items: MenuItem[]; favorites: Set<number>; viewer: Viewer }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <ProductCard key={item.id} item={item} isFavorite={favorites.has(item.id)} viewer={viewer} />
      ))}
    </div>
  );
}
