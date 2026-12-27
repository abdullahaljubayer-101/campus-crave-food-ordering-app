import Link from "next/link";
import { deleteReview } from "@/lib/actions/admin";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { ActionButton } from "./form";
import { Empty, Stars } from "./ui";

/** The newest reviews of one shop, or of every shop for admins. */
export async function ReviewList({ shopId, isDemo, canDelete = false }: { shopId?: number; isDemo: boolean; canDelete?: boolean }) {
  const supabase = await createClient();
  let query = supabase.from("reviews").select("*, products(name), shops(name)").order("created_at", { ascending: false }).limit(100);
  if (shopId) query = query.eq("shop_id", shopId);
  // The demo admin gets only the fake reviews, a real admin gets all of them.
  else if (isDemo) query = query.eq("is_demo", true);
  const { data: reviews } = await query;
  if (!reviews?.length) return <Empty title="No reviews yet" text="Students can review food after they collect it." />;
  return (
    <ul className="max-w-3xl divide-y divide-line">
      {reviews.map((review) => (
        <li key={review.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
          <div className="flex-1 basis-60">
            <p className="flex flex-wrap items-center gap-x-3">
              <Stars rating={review.rating} />
              <Link href={`/product/${review.product_id}`} className="link">{review.products?.name}</Link>
              {!shopId && <span className="text-muted">{review.shops?.name}</span>}
            </p>
            {review.comment && <p className="mt-1 break-words">{review.comment}</p>}
            <p className="text-muted">{review.author_name}, {formatDate(review.created_at)}</p>
          </div>
          {canDelete && (
            <ActionButton action={deleteReview.bind(null, review.id)} confirm="Delete this review?" className="button button-danger button-small">Delete</ActionButton>
          )}
        </li>
      ))}
    </ul>
  );
}
