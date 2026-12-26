import { ReviewList } from "@/components/review-list";
import { PageTitle } from "@/components/ui";
import { getMyShop } from "@/lib/session";

export const metadata = { title: "Reviews" };

export default async function VendorReviewsPage() {
  const shop = await getMyShop();
  return <><PageTitle title="Reviews" /><ReviewList shopId={shop.id} isDemo={shop.is_demo} /></>;
}
