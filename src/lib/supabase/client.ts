import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types";
import { supabaseKey, supabaseUrl } from "./env";

/** Supabase in the browser. Used for sign-in, photo uploads and live chat. */
export function createClient() {
  return createBrowserClient<Database>(supabaseUrl, supabaseKey);
}
