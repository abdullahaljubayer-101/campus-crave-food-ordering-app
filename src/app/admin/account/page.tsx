import { AccountPage } from "@/components/account-page";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Account" };

export default async function AdminAccountPage() {
  return <AccountPage profile={await requireRole("admin")} />;
}
