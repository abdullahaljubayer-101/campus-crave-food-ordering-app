import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { Enums, Tables } from "./supabase/types";

export type Role = Enums<"user_role">;
export type Profile = Tables<"profiles">;

/** The first page of each role. */
export const homeOf: Record<Role, string> = { customer: "/", vendor: "/vendor", admin: "/admin" };

/** The signed-in person, or null. Asked once per page, however often it is called. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return null;
  // The database hides the profile until a two-step account has entered its code.
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.claims.sub).maybeSingle();
  if (!profile) redirect("/two-step");
  return profile;
});

/** Stops anyone without the right role. */
export async function requireRole(role: Role): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.role !== role) redirect(homeOf[profile.role]);
  return profile;
}

/** The shop of the signed-in vendor. */
export const getMyShop = cache(async () => {
  const profile = await requireRole("vendor");
  const supabase = await createClient();
  const { data } = await supabase.from("shops").select("*").eq("owner_id", profile.id).single();
  if (!data) throw new Error("This vendor has no shop");
  return data;
});
