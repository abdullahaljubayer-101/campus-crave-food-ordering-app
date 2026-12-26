import { NotificationList } from "@/components/notification-list";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  await requireRole("customer");
  return <main className="page"><NotificationList /></main>;
}
