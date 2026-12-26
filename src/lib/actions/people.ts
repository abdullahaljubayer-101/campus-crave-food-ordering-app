"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { done, failed, readableError, type ActionResult } from "@/lib/result";
import { getProfile, homeOf } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { firstIssue, id, profileForm } from "@/lib/validation";

const demoRole = z.enum(["customer", "vendor", "admin"]);

/** One-click demo. The password stays on the server. */
export async function signInAsDemo(role: z.infer<typeof demoRole>): Promise<ActionResult> {
  const input = demoRole.safeParse(role);
  const password = process.env.DEMO_PASSWORD;
  if (!input.success || !password) return failed("The demo is not available right now");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: `demo.${input.data}@example.com`, password });
  if (error) return failed("The demo is busy. Please try again in a minute.");
  redirect(homeOf[input.data]);
}

export async function saveProfile(form: z.input<typeof profileForm>): Promise<ActionResult> {
  const input = profileForm.safeParse(form);
  if (!input.success) return failed(firstIssue(input.error));
  const me = await getProfile();
  if (!me) return failed("Please sign in again");
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(input.data).eq("id", me.id);
  if (error) return failed(readableError(error));
  revalidatePath("/", "layout");
  return done("Saved");
}

/** Opens (or finds) the chat with a shop, or with the customer of an order. */
export async function openChat(target: { shopId: number } | { orderId: number }): Promise<ActionResult> {
  const input = z.union([z.object({ shopId: id }), z.object({ orderId: id })]).safeParse(target);
  if (!input.success) return failed("This chat is not available");
  const me = await getProfile();
  if (!me) redirect("/login");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc(
    "open_chat",
    "shopId" in input.data ? { p_shop: input.data.shopId } : { p_order: input.data.orderId },
  );
  if (error) return failed(readableError(error));
  redirect(`${me.role === "vendor" ? "/vendor" : ""}/messages/${data}`);
}

export async function markNotificationsRead(): Promise<void> {
  const me = await getProfile();
  if (!me) return;
  const supabase = await createClient();
  await supabase.from("notifications").update({ read_at: new Date().toISOString() })
    .eq("user_id", me.id).is("read_at", null);
  revalidatePath("/", "layout");
}
