import { Bell, Home, MessageCircle, ReceiptText, ShoppingBasket, Store, UserRound } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LiveUpdates } from "@/components/live-updates";
import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";
import { getUnread } from "@/lib/data";
import { getProfile, homeOf } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

async function getCartCount() {
  const supabase = await createClient();
  const { data } = await supabase.from("cart_items").select("quantity");
  return data?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
}

const icon = "grid size-11 place-items-center rounded-xl hover:bg-field [&>span]:absolute [&>span]:-top-0.5 [&>span]:-right-0.5";
const text = "rounded-xl px-3 py-2 font-semibold hover:bg-field";
const tab = "flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-sm font-semibold [&>span]:absolute [&>span]:top-0 [&>span]:left-1/2 [&>span]:ml-1";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const profile = await getProfile();
  const isCustomer = profile?.role === "customer";
  const [cart, unread] = isCustomer
    ? await Promise.all([getCartCount(), getUnread("customer")])
    : [0, { notifications: 0, chats: 0 }];

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-white focus:p-3">Skip to content</a>
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex h-17 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <Logo />
          <nav aria-label="Main" className="ml-5 hidden gap-1 md:flex">
            <NavLink href="/" exact className={text} active="bg-leaf-soft text-leaf">Menu</NavLink>
            <NavLink href="/shops" className={text} active="bg-leaf-soft text-leaf">Shops</NavLink>
            {isCustomer && (
              <>
                <NavLink href="/orders" className={text} active="bg-leaf-soft text-leaf">Orders</NavLink>
                <NavLink href="/favorites" className={text} active="bg-leaf-soft text-leaf">Favorites</NavLink>
              </>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            {isCustomer && (
              <>
                <LiveUpdates userId={profile.id} />
                <NavLink href="/messages" label="Messages" count={unread.chats} className={icon} active="bg-leaf-soft text-leaf">
                  <MessageCircle className="size-6" aria-hidden="true" />
                </NavLink>
                <NavLink href="/notifications" label="Notifications" count={unread.notifications} className={icon} active="bg-leaf-soft text-leaf">
                  <Bell className="size-6" aria-hidden="true" />
                </NavLink>
                <NavLink href="/account" label="Account" className={`${icon} max-md:hidden`} active="bg-leaf-soft text-leaf">
                  <UserRound className="size-6" aria-hidden="true" />
                </NavLink>
                <NavLink href="/cart" label="Cart" className="button button-main button-small ml-1 max-md:hidden" active="" count={cart}>
                  <ShoppingBasket className="size-5" aria-hidden="true" /> Cart
                </NavLink>
              </>
            )}
            {profile && !isCustomer && <Link href={homeOf[profile.role]} className="button button-main button-small">My dashboard</Link>}
            {!profile && <Link href="/login" className="button button-main button-small">Sign in</Link>}
          </div>
        </div>
      </header>

      <div id="content" className="flex-1">{children}</div>

      <footer className={`bg-leaf text-white ${isCustomer ? "max-md:pb-20" : ""}`}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-8 sm:px-6">
          <Logo light />
          <nav aria-label="More" className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
            <Link href="/register/vendor" className="hover:underline">Open a shop</Link>
            <Link href="/terms" className="hover:underline">Terms</Link>
            <a href="https://github.com/abdullahaljubayer-101/campus-crave-food-ordering-app" className="hover:underline">Code on GitHub</a>
          </nav>
          <p className="w-full text-leaf-soft">A student project for canteens at United International University. No real food is sold here.</p>
        </div>
      </footer>

      {isCustomer && (
        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-white px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:hidden">
          <NavLink href="/" exact className={tab} active="text-leaf bg-leaf-soft"><Home className="size-6" aria-hidden="true" />Menu</NavLink>
          <NavLink href="/shops" className={tab} active="text-leaf bg-leaf-soft"><Store className="size-6" aria-hidden="true" />Shops</NavLink>
          <NavLink href="/cart" className={tab} active="text-leaf bg-leaf-soft" count={cart}><ShoppingBasket className="size-6" aria-hidden="true" />Cart</NavLink>
          <NavLink href="/orders" className={tab} active="text-leaf bg-leaf-soft"><ReceiptText className="size-6" aria-hidden="true" />Orders</NavLink>
          <NavLink href="/account" className={tab} active="text-leaf bg-leaf-soft"><UserRound className="size-6" aria-hidden="true" />Account</NavLink>
        </nav>
      )}
    </div>
  );
}
