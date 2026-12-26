"use server";

import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { done, failed, readableError, type ActionResult } from "@/lib/result";
import { createClient } from "@/lib/supabase/server";
import { firstIssue, id, productForm, shopForm } from "@/lib/validation";
import { getMyShop } from "@/lib/session";

export async function saveProduct(form: z.input<typeof productForm>): Promise<ActionResult> {
  const input = productForm.safeParse(form);
  if (!input.success) return failed(firstIssue(input.error));
  const { data } = input;
  const supabase = await createClient();
  const { error } = await supabase.rpc("save_product", {
    // The generated types do not know that these two may be null.
    p_id: data.id as number,
    p_image_path: data.imagePath as string,
    p_name: data.name,
    p_description: data.description,
    p_price: data.price,
    p_available: data.isAvailable,
    p_categories: data.categories,
  });
  if (error) return failed(readableError(error));
  revalidatePath("/", "layout");
  return done("Saved");
}

export async function setProductAvailable(productId: number, isAvailable: boolean): Promise<ActionResult> {
  if (!id.safeParse(productId).success) return failed("Food not found");
  const shop = await getMyShop();
  const supabase = await createClient();
  const { error } = await supabase.from("products")
    .update({ is_available: Boolean(isAvailable) }).eq("id", productId).eq("shop_id", shop.id);
  if (error) return failed(readableError(error));
  revalidatePath("/", "layout");
  return done();
}

export async function deleteProduct(productId: number): Promise<ActionResult> {
  if (!id.safeParse(productId).success) return failed("Food not found");
  const shop = await getMyShop();
  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", productId).eq("shop_id", shop.id);
  if (error) return failed(readableError(error));
  revalidatePath("/", "layout");
  return done("Deleted");
}

export async function saveShop(form: z.input<typeof shopForm>): Promise<ActionResult> {
  const input = shopForm.safeParse(form);
  if (!input.success) return failed(firstIssue(input.error));
  const shop = await getMyShop();
  const supabase = await createClient();
  const { error } = await supabase.from("shops").update(input.data).eq("id", shop.id);
  if (error) return failed(readableError(error));
  revalidatePath("/", "layout");
  return done("Shop saved");
}
