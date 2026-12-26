import { NotificationList } from "@/components/notification-list";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Notifications" };

export default async function VendorNotificationsPage() {
  await requireRole("vendor");
  return <NotificationList />;
}
