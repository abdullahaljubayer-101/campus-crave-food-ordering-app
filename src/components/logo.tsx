import Link from "next/link";

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-2.5 text-xl font-bold whitespace-nowrap ${light ? "text-white" : "text-leaf"}`}>
      <svg viewBox="0 0 48 48" className="size-9 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="23" fill={light ? "#fffdf8" : "#14532d"} />
        <path d="M9 22C7 12 18 6 27 9s18 6 15 16-10 16-20 14S10 32 9 22z" fill={light ? "#e7efe9" : "#fff"} />
        <circle cx="24.5" cy="23" r="8" fill="#f7bd2f" />
      </svg>
      Campus Crave
    </Link>
  );
}
