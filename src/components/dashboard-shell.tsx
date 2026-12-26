import { Bell } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { homeOf, type Profile } from "@/lib/session";
import { LiveUpdates } from "./live-updates";
import { Logo } from "./logo";
import { NavLink } from "./nav-link";

export type NavItem = { href: string; label: string; exact?: boolean; count?: number };

/** The frame around every vendor and admin page: a sidebar, or a scrolling row on phones. */
export function DashboardShell({ profile, title, items, notifications, children }: {
  profile: Profile; title: string; items: NavItem[]; notifications: number; children: ReactNode;
}) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-white focus:p-3">Skip to content</a>
      <LiveUpdates userId={profile.id} />
      <header className="sticky top-0 z-20 flex flex-col gap-3 bg-leaf px-4 pt-3 pb-2 text-white sm:px-6 lg:h-dvh lg:gap-7 lg:px-4 lg:py-6">
        <div className="flex items-center justify-between gap-3">
          <Logo href={homeOf[profile.role]} light />
          <NavLink href={`${homeOf[profile.role]}/notifications`} label="Notifications" count={notifications}
            className="grid size-11 place-items-center rounded-xl hover:bg-leaf-dark [&>span]:absolute [&>span]:-top-0.5 [&>span]:-right-0.5" active="bg-leaf-dark">
            <Bell className="size-6" aria-hidden="true" />
          </NavLink>
        </div>
        <p className="hidden px-2 text-lg font-semibold lg:block">{title}</p>
        <nav aria-label="Dashboard" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {items.map((item) => (
            <NavLink key={item.href} href={item.href} exact={item.exact} count={item.count}
              className="flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2 font-semibold whitespace-nowrap hover:bg-leaf-dark" active="bg-leaf-dark">
              {item.label}
            </NavLink>
          ))}
        </nav>
        <Link href="/" className="mt-auto hidden rounded-xl px-3.5 py-2 font-semibold hover:bg-leaf-dark lg:block">See the menu</Link>
      </header>
      <main id="content" className="page mx-0">{children}</main>
    </div>
  );
}
