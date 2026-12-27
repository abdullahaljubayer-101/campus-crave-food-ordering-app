import { createClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

/** Vercel opens this four times a day (see vercel.json), so the free database never falls asleep. */
export async function GET() {
  const { error } = await createClient(supabaseUrl, supabaseKey).from("categories").select("id").limit(1);
  return Response.json({ ok: !error }, { status: error ? 503 : 200 });
}
