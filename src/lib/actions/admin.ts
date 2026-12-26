"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { done, failed, readableError, type ActionResult } from "@/lib/result";
import { createClient } from "@/lib/supabase/server";
import { id, uuid } from "@/lib/validation";

// Each function in the database checks that the caller really is an admin.

export async function setShopApproval(shopId: number, isApproved: boolean): Promise<ActionResult> {
  if (!id.safeParse(shopId).success) return failed("Shop not found");
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_shop_approval", { p_shop: shopId, p_approved: Boolean(isApproved) });
  if (error) return failed(readableError(error));
  revalidatePath("/", "layout");
  return done(isApproved ? "The shop is open" : "The shop is paused");
}

export async function setLoan(customerId: string, isEnabled: boolean, limit: number): Promise<ActionResult> {
  const input = z.object({ customerId: uuid, limit: z.number().min(0).max(50000) }).safeParse({ customerId, limit });
  if (!input.success) return failed("The limit must be between ৳0 and ৳50,000");
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_loan", {
    p_customer: customerId, p_enabled: Boolean(isEnabled), p_limit: limit,
  });
  if (error) return failed(readableError(error));
  revalidatePath("/admin", "layout");
  return done("Saved");
}

export async function recordRepayment(customerId: string, amount: number): Promise<ActionResult> {
  const input = z.object({ customerId: uuid, amount: z.number().positive() }).safeParse({ customerId, amount });
  if (!input.success) return failed("Enter how much was paid back");
  const supabase = await createClient();
  const { error } = await supabase.rpc("record_repayment", { p_customer: customerId, p_amount: amount });
  if (error) return failed(readableError(error));
  revalidatePath("/admin", "layout");
  return done("Payment saved");
}

export async function deleteReview(reviewId: number): Promise<ActionResult> {
  if (!id.safeParse(reviewId).success) return failed("Review not found");
  const supabase = await createClient();
  const { data, error } = await supabase.from("reviews").delete().eq("id", reviewId).select("id");
  if (error) return failed(readableError(error));
  if (data.length === 0) return failed("Review not found");
  revalidatePath("/", "layout");
  return done("Review deleted");
}
