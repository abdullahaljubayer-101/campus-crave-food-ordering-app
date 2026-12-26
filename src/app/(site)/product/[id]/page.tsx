import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Picture } from "@/components/picture";
import { AddToCart, FavoriteButton, ReviewForm } from "@/components/shopping";
import { Badge, Rating, Stars } from "@/components/ui";
import { getFavoriteIds, getMenuItem, viewerOf } from "@/lib/data";
import { formatDate, taka } from "@/lib/format";
import { getProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getMenuItem(Number((await params).id));
  return item ? { title: item.name, description: item.description } : { title: "Food not found" };
}

export default async function ProductPage({ params }: Props) {
  const item = await getMenuItem(Number((await params).id));
  if (!item) notFound();
  const supabase = await createClient();
  const [profile, favorites, { data: reviews }] = await Promise.all([
    getProfile(), getFavoriteIds(),
    supabase.from("reviews").select("*").eq("product_id", item.id).order("created_at", { ascending: false }).limit(50),
  ]);
  const isCustomer = profile?.role === "customer";
  const { count: collected } = isCustomer
    ? await supabase.from("order_items").select("id, orders!inner(status)", { count: "exact", head: true })
        .eq("product_id", item.id).eq("orders.status", "collected").eq("orders.customer_id", profile.id)
    : { count: 0 };
  const mine = reviews?.find((review) => review.customer_id === profile?.id);

  return (
    <main className="page grid gap-12">
      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="relative">
          <Picture path={item.image_path} art={item.art} name={item.name} className="aspect-square w-full rounded-3xl" />
          {isCustomer && <FavoriteButton productId={item.id} name={item.name} isFavorite={favorites.has(item.id)} className="absolute top-4 right-4" />}
        </div>
        <div className="grid content-center gap-4">
          <div className="flex flex-wrap gap-2">
            {item.categories.map((category) => (
              <Link key={category} href={`/?category=${encodeURIComponent(category)}#menu`}><Badge>{category}</Badge></Link>
            ))}
          </div>
          <h1>{item.name}</h1>
          <p className="flex flex-wrap items-center gap-x-4 text-muted">
            <Link href={`/shops/${item.shop_id}`} className="link">{item.shop_name}</Link>
            <Rating average={item.rating_average} count={item.rating_count} />
          </p>
          <p className="max-w-prose text-lg">{item.description}</p>
          <p className="text-4xl font-bold tabular-nums">{taka(item.price)}</p>
          <div className="max-w-xs">
            <AddToCart productId={item.id} name={item.name} isAvailable={item.is_available} viewer={viewerOf(profile)} withQuantity />
          </div>
        </div>
      </div>

      <section className="grid items-start gap-8 md:grid-cols-2 md:gap-12">
        <div>
          <h2 className="mb-4">Reviews</h2>
          {reviews?.length ? (
            <ul className="divide-y divide-line">
              {reviews.map((review) => (
                <li key={review.id} className="grid gap-1 py-4 first:pt-0">
                  <span className="flex flex-wrap items-center gap-x-3"><strong>{review.author_name}</strong><Stars rating={review.rating} /></span>
                  {review.comment && <p className="break-words">{review.comment}</p>}
                  <span className="text-muted">{formatDate(review.created_at)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-muted">Nobody has reviewed this yet.</p>}
        </div>
        {Boolean(collected) && <ReviewForm productId={item.id} name={item.name} rating={mine?.rating} comment={mine?.comment} />}
      </section>
    </main>
  );
}
