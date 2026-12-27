import { execFileSync } from "node:child_process";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../src/lib/supabase/types.ts";

// These tests talk to the local database only. Start it with "npm run db:start".
export const url = "http://127.0.0.1:54321";
export const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const inbox = "http://127.0.0.1:54324/api/v1";

export type Client = SupabaseClient<Database>;

export const visitor = (): Client =>
  createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

export async function demo(role: "customer" | "vendor" | "admin") {
  const client = visitor();
  const { data, error } = await client.auth.signInWithPassword({
    email: `demo.${role}@example.com`, password: "campus-crave-local",
  });
  if (error) throw error;
  return { client, id: data.user.id };
}

/** Waits for the newest email to an address and returns its 6 digit code. */
export async function emailCode(address: string, after = 0): Promise<string> {
  for (let attempt = 0; attempt < 40; attempt++) {
    const list = await fetch(`${inbox}/search?query=${encodeURIComponent(`to:${address}`)}`).then((r) => r.json());
    if (list.messages.length > after) {
      const mail = await fetch(`${inbox}/message/${list.messages[0].ID}`).then((r) => r.json());
      const code = /\b\d{6}\b/.exec(mail.Text)?.[0];
      if (code) return code;
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`No email for ${address}`);
}

export const testPassword = "Orange-boat-42";

/** Makes a real (not demo) account through the normal sign-up. */
export async function signUp(details: Record<string, string>) {
  const email = `test-${crypto.randomUUID()}@example.com`;
  const client = visitor();
  const { error } = await client.auth.signUp({ email, password: testPassword, options: { data: details } });
  if (error) throw error;
  const { data, error: codeError } = await client.auth.verifyOtp({ email, token: await emailCode(email), type: "email" });
  if (codeError) throw codeError;
  return { client, email, id: data.user!.id };
}

/** Admins are only made by hand in the database, so the tests do the same. */
export function makeAdmin(id: string) {
  execFileSync("npx", ["supabase", "db", "query", "--local", `update public.profiles set role = 'admin' where id = '${id}'`]);
}
