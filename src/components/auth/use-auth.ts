"use client";

import { useState } from "react";
import { authMessage } from "@/lib/auth-errors";
import type { ActionResult } from "@/lib/result";
import { createClient } from "@/lib/supabase/client";

/** Runs a Supabase Auth call and keeps its message and loading state. */
export function useAuth() {
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);

  async function run(
    call: (auth: ReturnType<typeof createClient>["auth"]) => Promise<{ error: Error | null }>,
  ): Promise<boolean> {
    setIsPending(true);
    setResult(null);
    try {
      const { error } = await call(createClient().auth);
      if (error) setResult({ ok: false, message: authMessage(error) });
      return !error;
    } catch (error) {
      setResult({ ok: false, message: authMessage(error instanceof Error ? error : new Error("Unknown")) });
      return false;
    } finally {
      setIsPending(false);
    }
  }
  return { run, isPending, result, setResult };
}

/** A full page load, so the server sees the new session everywhere. */
export const goTo = (path: string) => window.location.assign(path);

/**
 * Emails a code to an existing account. An unknown email gets the same answer
 * as a known one, so nobody can find out who has an account.
 */
export async function sendSignInCode(auth: ReturnType<typeof createClient>["auth"], email: string) {
  const { error } = await auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
  return { error: error?.code === "otp_disabled" ? null : error };
}
