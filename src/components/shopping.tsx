"use client";

import { Heart, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition, type FormEvent } from "react";
import { addToCart, placeOrder, saveReview, setCartQuantity, setFavorite } from "@/lib/actions/shopping";
import type { Viewer } from "@/lib/data";
import { taka } from "@/lib/format";
import { Message, TextArea, useAction } from "./form";

export function AddToCart({ productId, name, isAvailable, viewer, withQuantity = false }: {
  productId: number; name: string; isAvailable: boolean; viewer: Viewer; withQuantity?: boolean;
}) {
  const { run, isPending, result } = useAction();
  const [quantity, setQuantity] = useState(1);

  if (!isAvailable) return <p className="grid min-h-11 place-items-center rounded-xl bg-field font-semibold text-muted">Sold out</p>;
  if (viewer === "staff") return null;
  if (viewer === "visitor") {
    return <Link href="/login" className="button button-quiet px-3">Sign in to order<span className="sr-only"> {name}</span></Link>;
  }
  return (
    <div className="grid gap-3">
      {withQuantity && <Stepper value={quantity} onChange={setQuantity} name={name} />}
      <button type="button" className="button button-yolk" disabled={isPending} aria-label={`Add ${name} to cart`}
        onClick={() => run(() => addToCart(productId, quantity))}>
        {result?.ok ? "Added" : "Add to cart"}
      </button>
      {result && !result.ok && <Message result={result} />}
      <span role="status" className="sr-only">{result?.ok && `${name} added to your cart`}</span>
    </div>
  );
}

function Stepper({ value, onChange, name, min = 1 }: { value: number; onChange: (value: number) => void; name: string; min?: number }) {
  const button = "grid size-11 place-items-center rounded-lg hover:bg-leaf-soft disabled:opacity-40";
  return (
    <div className="inline-flex items-center gap-1 justify-self-start rounded-xl bg-field">
      <button type="button" className={button} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`One less ${name}`}>
        <Minus className="size-4.5" aria-hidden="true" />
      </button>
      <span className="w-7 text-center font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={button} disabled={value >= 20} onClick={() => onChange(value + 1)} aria-label={`One more ${name}`}>
        <Plus className="size-4.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function FavoriteButton({ productId, name, isFavorite, className = "" }: {
  productId: number; name: string; isFavorite: boolean; className?: string;
}) {
  const [, startTransition] = useTransition();
  const [saved, setSaved] = useState(isFavorite);
  const [shown, setShown] = useOptimistic(saved);
  return (
    <button type="button" aria-pressed={shown} aria-label={`${name} in favorites`}
      className={`grid size-11 place-items-center rounded-full bg-white text-chilli shadow-sm hover:bg-chilli-soft ${className}`}
      onClick={() => startTransition(async () => {
        setShown(!shown);
        const result = await setFavorite(productId, !shown);
        if (result.ok) setSaved(!shown);
      })}>
      <Heart className={`size-5.5 ${shown ? "fill-current" : ""}`} aria-hidden="true" />
    </button>
  );
}

export function CartQuantity({ productId, name, quantity }: { productId: number; name: string; quantity: number }) {
  const { run, isPending, result } = useAction();
  const [, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(quantity);
  const change = (next: number) => startTransition(async () => {
    setShown(next);
    run(() => setCartQuantity(productId, next));
  });
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <Stepper value={shown} onChange={change} name={name} />
      <button type="button" className="link" disabled={isPending} onClick={() => change(0)} aria-label={`Remove ${name}`}>Remove</button>
      {result && !result.ok && <Message result={result} />}
    </div>
  );
}

export function Checkout({ total, loan }: { total: number; loan: { left: number } | null }) {
  const { run, isPending, result } = useAction();
  const [payment, setPayment] = useState<"cash" | "loan">("cash");
  const canBorrow = loan !== null && loan.left >= total;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = String(new FormData(event.currentTarget).get("note"));
    run(() => placeOrder(payment, note), "/orders");
  }
  const option = "flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3.5 has-checked:border-leaf has-checked:bg-leaf-soft has-disabled:cursor-not-allowed has-disabled:opacity-60";
  return (
    <form onSubmit={submit} className="panel grid gap-5 lg:sticky lg:top-24">
      <h2>Checkout</h2>
      <fieldset className="grid gap-2">
        <legend className="label">How will you pay?</legend>
        <label className={option}>
          <input type="radio" name="payment" checked={payment === "cash"} onChange={() => setPayment("cash")} className="mt-1 size-5 accent-leaf" />
          <span><strong>Cash</strong><span className="block text-muted">Pay when you collect the food</span></span>
        </label>
        {loan && (
          <label className={option}>
            <input type="radio" name="payment" checked={payment === "loan"} disabled={!canBorrow} onChange={() => setPayment("loan")} className="mt-1 size-5 accent-leaf" />
            <span><strong>Pay later</strong><span className="block text-muted">{taka(loan.left)} left of your limit</span></span>
          </label>
        )}
      </fieldset>
      <TextArea label="Note for the shop (optional)" name="note" rows={2} maxLength={200} />
      <p className="flex items-baseline justify-between border-t border-line pt-4">
        <span className="font-semibold">Total</span>
        <span className="text-2xl font-bold tabular-nums">{taka(total)}</span>
      </p>
      <Message result={result} />
      <button className="button button-yolk" disabled={isPending}>Place order</button>
    </form>
  );
}

export function ReviewForm({ productId, name, rating = 0, comment = "" }: { productId: number; name: string; rating?: number; comment?: string }) {
  const { run, isPending, result } = useAction();
  const [stars, setStars] = useState(rating);
  return (
    <form className="panel grid gap-4" onSubmit={(event) => {
      event.preventDefault();
      const text = String(new FormData(event.currentTarget).get("comment"));
      run(() => saveReview(productId, stars, text));
    }}>
      <h2>{rating ? "Your review" : `How was the ${name}?`}</h2>
      <fieldset>
        <legend className="sr-only">Stars</legend>
        <div className="flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="grid size-11 cursor-pointer place-items-center rounded-lg has-focus-visible:outline-3 has-focus-visible:outline-pond">
              <input type="radio" name="stars" value={n} checked={stars === n} onChange={() => setStars(n)} className="sr-only" aria-label={`${n} out of 5`} />
              <svg viewBox="0 0 24 24" className={`size-8 ${n <= stars ? "fill-yolk-dark" : "fill-line"}`} aria-hidden="true">
                <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L7 14.2l-5-4.9 6.9-1z" />
              </svg>
            </label>
          ))}
        </div>
      </fieldset>
      <TextArea label="Comment (optional)" name="comment" defaultValue={comment} rows={3} maxLength={500} />
      <p className="text-muted">Your first name is shown next to your review.</p>
      <Message result={result} />
      <button className="button button-main justify-self-start" disabled={isPending || stars === 0}>Save review</button>
    </form>
  );
}
