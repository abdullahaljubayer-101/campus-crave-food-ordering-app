import Link from "next/link";
import { AccountPage } from "@/components/account-page";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Account" };

export default async function CustomerAccountPage() {
  const profile = await requireRole("customer");
  const link = "rounded-2xl bg-field px-5 py-4 text-lg font-semibold hover:bg-leaf-soft";
  return (
    <main className="page">
      <AccountPage profile={profile}>
        <nav aria-label="Your things" className="grid gap-3">
          <Link href="/orders" className={link}>Orders</Link>
          <Link href="/favorites" className={link}>Favorites</Link>
          <Link href="/loan" className={link}>Pay later</Link>
        </nav>
      </AccountPage>
    </main>
  );
}
