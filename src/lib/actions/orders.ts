"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { done, failed, readableError, type ActionResult } from "@/lib/result";
import { createClient } from "@/lib/supabase/server";
import { id } from "@/lib/validation";

const nextStatus = z.enum(["preparing", "ready", "collected", "cancelled"]);

/** The database decides who may move an order, and in which direction. */
export async function setOrderStatus(orderId: number, status: z.infer<typeof nextStatus>): Promise<ActionResult> {
  if (!id.safeParse(orderId).success || !nextStatus.safeParse(status).success) return failed("Order not found");
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_order_status", { p_order: orderId, p_status: status });
  if (error) return failed(readableError(error));
  revalidatePath("/", "layout");
  return done();
}
