import type { Enums } from "./supabase/types";
import { supabaseUrl } from "./supabase/env";

export type OrderStatus = Enums<"order_status">;

const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const timeZone = "Asia/Dhaka";
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone });
const dayAndYear = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone });
const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone });

export const taka = (amount: number) => `৳${number.format(amount)}`;
export const formatDate = (value: string) => dayAndYear.format(new Date(value));
export const formatTime = (value: string) => time.format(new Date(value));
export const formatDateTime = (value: string) => `${day.format(new Date(value))}, ${formatTime(value)}`;
export const plural = (count: number, word: string) => `${number.format(count)} ${word}${count === 1 ? "" : "s"}`;

/** Photos are kept as "user id/file name" and served from the public photos bucket. */
export const photoUrl = (path: string) => `${supabaseUrl}/storage/v1/object/public/photos/${path}`;

export const statusLabels: Record<OrderStatus, string> = {
  placed: "Placed",
  preparing: "Preparing",
  ready: "Ready",
  collected: "Collected",
  cancelled: "Cancelled",
};
