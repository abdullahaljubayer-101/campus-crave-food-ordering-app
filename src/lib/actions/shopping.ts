"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { done, failed, readableError, type ActionResult } from "@/lib/result";
import { getProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { id } from "@/lib/validation";

const quantity = z.number().int().min(1).max(20);

async function customer() {
  const profile = await getProfile();
  return profile?.role === "customer" ? profile : null;
}
const signInFirst = failed("Please sign in as a customer first");

export async function addToCart(productId: number, amount: number): Promise<ActionResult> {
  const input = z.object({ productId: id, amount: quantity }).safeParse({ productId, amount });
  if (!input.success) return failed("Please check the quantity");
  const me = await customer();
  if (!me) return signInFirst;

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("cart_items").select("quantity").eq("customer_id", me.id).eq("product_id", productId).maybeSingle();
  const { error } = current
    ? await supabase.from("cart_items").update({ quantity: Math.min(current.quantity + amount, 20) })
        .eq("customer_id", me.id).eq("product_id", productId)
    : await supabase.from("cart_items").insert({ customer_id: me.id, product_id: productId, quantity: amount });
  if (error) return failed(error.code === "42501" ? "This food is not available right now" : readableError(error));
  revalidatePath("/", "layout");
  return done("Added to your cart");
}

/** Zero removes the food from the cart. */
export async function setCartQuantity(productId: number, amount: number): Promise<ActionResult> {
  const input = z.object({ productId: id, amount: z.number().int().min(0).max(20) }).safeParse({ productId, amount });
  if (!input.success) return failed("Please check the quantity");
  const me = await customer();
  if (!me) return signInFirst;

  const cart = (await createClient()).from("cart_items");
  const { error } = await (amount === 0 ? cart.delete() : cart.update({ quantity: amount }))
    .eq("customer_id", me.id).eq("product_id", productId);
  if (error) return failed(readableError(error));
  revalidatePath("/", "layout");
  return done();
}

export async function setFavorite(productId: number, isFavorite: boolean): Promise<ActionResult> {
  if (!id.safeParse(productId).success) return failed("Food not found");
  const me = await customer();
  if (!me) return signInFirst;

  const favorites = (await createClient()).from("favorites");
  const { error } = isFavorite
    ? await favorites.insert({ customer_id: me.id, product_id: productId })
    : await favorites.delete().eq("customer_id", me.id).eq("product_id", productId);
  // 23505 means it was already a favorite, which is what the visitor wanted.
  if (error && error.code !== "23505") return failed(readableError(error));
  revalidatePath("/favorites");
  return done();
}

export async function placeOrder(payment: "cash" | "loan", note: string): Promise<ActionResult> {
  const input = z.object({ payment: z.enum(["cash", "loan"]), note: z.string().max(200) }).safeParse({ payment, note });
  if (!input.success) return failed("Your note can have 200 characters at most");
  const supabase = await createClient();
  const { error } = await supabase.rpc("place_order", { p_payment: input.data.payment, p_note: input.data.note });
  if (error) return failed(readableError(error));
  revalidatePath("/", "layout");
  return done("Order placed");
}

export async function saveReview(productId: number, rating: number, comment: string): Promise<ActionResult> {
  const input = z
    .object({ productId: id, rating: z.number().int().min(1).max(5), comment: z.string().max(500) })
    .safeParse({ productId, rating, comment });
  if (!input.success) return failed("Pick 1 to 5 stars and keep the comment under 500 characters");
  const supabase = await createClient();
  const { error } = await supabase.rpc("save_review", { p_product: productId, p_rating: rating, p_comment: comment });
  if (error) return failed(readableError(error));
  revalidatePath(`/product/${productId}`);
  return done("Thanks for your review");
}
