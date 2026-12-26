"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** A menu link that knows when its page is open. */
export function NavLink({ href, exact, className = "", active, count, label, children }: {
  href: string; exact?: boolean; className?: string; active: string; count?: number; label?: string; children: ReactNode;
}) {
  const pathname = usePathname();
  const isActive = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link href={href} aria-current={isActive ? "page" : undefined}
      aria-label={label && (count ? `${label}, ${count} new` : label)}
      className={`relative ${className} ${isActive ? active : ""}`}>
      {children}
      {Boolean(count) && (
        <span aria-hidden="true" className="grid h-5.5 min-w-5.5 place-items-center rounded-full bg-yolk px-1.5 text-sm leading-none font-bold text-ink">
          {count}
        </span>
      )}
    </Link>
  );
}
