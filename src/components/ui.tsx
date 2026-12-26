import Link from "next/link";
import { Star } from "lucide-react";
import type { ReactNode } from "react";
import { statusLabels, type OrderStatus } from "@/lib/format";
import { DishArt } from "./dish-art";

export function PageTitle({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1>{title}</h1>
        {text && <p className="mt-1.5 max-w-prose text-muted">{text}</p>}
      </div>
      {children}
    </div>
  );
}

const tones = {
  green: "bg-leaf-soft text-leaf",
  yellow: "bg-[#fdf0cc] text-[#6b4700]",
  red: "bg-chilli-soft text-chilli",
  blue: "bg-pond-soft text-pond",
  plain: "bg-field text-muted",
};

export function Badge({ tone = "plain", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`inline-block rounded-md px-2.5 py-0.5 text-[0.95rem] font-semibold whitespace-nowrap ${tones[tone]}`}>{children}</span>;
}

const statusTones: Record<OrderStatus, keyof typeof tones> = {
  placed: "yellow", preparing: "blue", ready: "green", collected: "plain", cancelled: "red",
};
export const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <Badge tone={statusTones[status]}>{statusLabels[status]}</Badge>
);

export function Rating({ average, count }: { average: number; count: number }) {
  if (count === 0) return <span className="text-muted">No reviews yet</span>;
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <Star className="size-4 fill-yolk-dark text-yolk-dark" aria-hidden="true" />
      <span className="font-semibold">{average.toFixed(1)}</span>
      <span className="text-muted">({count})</span>
      <span className="sr-only">out of 5, {count} reviews</span>
    </span>
  );
}

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`size-4.5 ${n <= rating ? "fill-yolk-dark text-yolk-dark" : "fill-line text-line"}`} />
      ))}
    </span>
  );
}

/** Shown when a list is empty, always with something to do next. */
export function Empty({ title, text, href, action, isPage = false }: {
  title: string; text: string; href?: string; action?: string; isPage?: boolean;
}) {
  const Title = isPage ? "h1" : "h2";
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl bg-field px-6 py-12 text-center">
      <DishArt name="plate" withField={false} className="size-28" />
      <Title>{title}</Title>
      <p className="max-w-sm text-muted">{text}</p>
      {href && action && <Link href={href} className="button button-main mt-2">{action}</Link>}
    </div>
  );
}

export function Figure({ label, value, href }: { label: string; value: string; href?: string }) {
  const content = (
    <>
      <span className="block text-3xl font-bold tabular-nums [font-stretch:108%]">{value}</span>
      <span className="text-muted">{label}</span>
    </>
  );
  return href
    ? <Link href={href} className="block rounded-2xl bg-field p-5 hover:bg-leaf-soft">{content}</Link>
    : <div className="rounded-2xl bg-field p-5">{content}</div>;
}
