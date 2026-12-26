import { StaffOrders } from "@/components/staff-orders";
import { PageTitle } from "@/components/ui";
import { getOrders } from "@/lib/data";
import { getMyShop } from "@/lib/session";

export const metadata = { title: "Orders" };

export default async function VendorOrdersPage() {
  const shop = await getMyShop();
  const [open, past] = await Promise.all([getOrders({ shop: shop.id, open: true }), getOrders({ shop: shop.id, open: false, limit: 50 })]);
  return <><PageTitle title="Orders" text="The oldest order comes first." /><StaffOrders open={open.reverse()} past={past} /></>;
}
