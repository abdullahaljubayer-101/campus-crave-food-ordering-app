import { ReviewList } from "@/components/review-list";
import { PageTitle } from "@/components/ui";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Reviews" };

export default async function AdminReviewsPage() {
  const me = await requireRole("admin");
  return <><PageTitle title="Reviews" text="Delete a review only when it is rude or not about the food." /><ReviewList isDemo={me.is_demo} canDelete /></>;
}
