import { ShopForm } from "@/components/account-forms";
import { AccountPage } from "@/components/account-page";
import { getMyShop, requireRole } from "@/lib/session";

export const metadata = { title: "Account" };

export default async function VendorAccountPage() {
  const [profile, shop] = await Promise.all([requireRole("vendor"), getMyShop()]);
  return <AccountPage profile={profile}><ShopForm shop={shop} profile={profile} /></AccountPage>;
}
