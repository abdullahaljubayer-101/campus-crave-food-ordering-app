import "server-only";
import { cache } from "react";
import { toPattern } from "./search";
import type { Tables } from "./supabase/types";
import { createClient } from "./supabase/server";

type Raw = Tables<"menu">;
/** Views lose their "not null" in the generated types. Only the picture may really be missing. */
export type MenuItem = { [K in keyof Raw]: K extends "image_path" | "art" ? Raw[K] : NonNullable<Raw[K]> };

/** Visitors see a sign-in button, customers can order, vendors and admins only look. */
export type Viewer = "visitor" | "customer" | "staff";
export const viewerOf = (profile: { role: string } | null): Viewer =>
  !profile ? "visitor" : profile.role === "customer" ? "customer" : "staff";

export type MenuFilters = {
  search?: string; category?: string; shop?: number; min?: number; max?: number;
  sort?: "new" | "price" | "rating"; ids?: number[];
};

export async function getMenu(filters: MenuFilters = {}): Promise<MenuItem[]> {
  const supabase = await createClient();
  let query = supabase.from("menu").select("*").eq("is_approved", true);
  if (filters.search) query = query.ilike("name", toPattern(filters.search));
  if (filters.category) query = query.contains("categories", [filters.category]);
  if (filters.shop) query = query.eq("shop_id", filters.shop);
  if (filters.min) query = query.gte("price", filters.min);
  if (filters.max) query = query.lte("price", filters.max);
  if (filters.ids) query = query.in("id", filters.ids);

  query = query.order("is_available", { ascending: false });
  if (filters.sort === "price") query = query.order("price");
  if (filters.sort === "rating") query = query.order("rating_average", { ascending: false });
  const { data, error } = await query.order("id").limit(120).overrideTypes<MenuItem[], { merge: false }>();
  if (error) throw new Error(`Menu: ${error.message}`);
  return data;
}

/** Everything a shop sells, also while the shop is waiting for approval. */
export async function getShopMenu(shopId: number): Promise<MenuItem[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("menu").select("*").eq("shop_id", shopId).order("id");
  return (data ?? []) as MenuItem[];
}

export async function getMenuItem(id: number): Promise<MenuItem | null> {
  if (!Number.isSafeInteger(id) || id < 1) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("menu").select("*").eq("id", id).maybeSingle();
  return data as MenuItem | null;
}

export const getCategories = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("id, name").order("position");
  return data ?? [];
});

export const getFavoriteIds = cache(async (): Promise<Set<number>> => {
  const supabase = await createClient();
  const { data } = await supabase.from("favorites").select("product_id").order("created_at", { ascending: false });
  return new Set(data?.map((row) => row.product_id));
});

/** What a customer owes. The database decides whose entries are visible. */
export async function getLoanBalance(customerId: string): Promise<number> {
  const supabase = await createClient();
  const { data } = await supabase.from("loan_balances").select("balance").eq("customer_id", customerId).maybeSingle();
  return data?.balance ?? 0;
}

const orderFields = "*, order_items(id, name, price, quantity, product_id)";

export async function getOrders(filter: { customer?: string; shop?: number; open?: boolean; limit?: number } = {}) {
  const supabase = await createClient();
  let query = supabase.from("orders").select(orderFields).order("created_at", { ascending: false }).limit(filter.limit ?? 100);
  if (filter.customer) query = query.eq("customer_id", filter.customer);
  if (filter.shop) query = query.eq("shop_id", filter.shop);
  if (filter.open !== undefined) {
    query = filter.open
      ? query.in("status", ["placed", "preparing", "ready"])
      : query.in("status", ["collected", "cancelled"]);
  }
  const { data, error } = await query;
  if (error) throw new Error(`Orders: ${error.message}`);
  return data;
}
export type OrderWithItems = Awaited<ReturnType<typeof getOrders>>[number];

/** The numbers next to the menu icons. */
export const getUnread = cache(async (side: "customer" | "shop") => {
  const supabase = await createClient();
  const [notifications, chats] = await Promise.all([
    supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
    supabase.from("conversations").select("last_message_at, customer_read_at, shop_read_at"),
  ]);
  const unreadChats = chats.data?.filter((chat) =>
    chat.last_message_at > (side === "customer" ? chat.customer_read_at : chat.shop_read_at));
  return { notifications: notifications.count ?? 0, chats: unreadChats?.length ?? 0 };
});
