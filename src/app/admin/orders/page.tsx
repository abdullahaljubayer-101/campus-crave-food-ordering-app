import { StaffOrders } from "@/components/staff-orders";
import { PageTitle } from "@/components/ui";
import { getOrders } from "@/lib/data";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Orders" };

export default async function AdminOrdersPage() {
  await requireRole("admin");
  const [open, past] = await Promise.all([getOrders({ open: true }), getOrders({ open: false, limit: 100 })]);
  return <><PageTitle title="Orders" text="Every shop on campus. The oldest order comes first." /><StaffOrders open={open.reverse()} past={past} showShop /></>;
}
