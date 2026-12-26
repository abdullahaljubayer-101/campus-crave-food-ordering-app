"use client";

import type { FormEvent } from "react";
import { Field, Message } from "@/components/form";
import { goTo, sendSignInCode, useAuth } from "./use-auth";

const codeInput = {
  name: "code", inputMode: "numeric", autoComplete: "one-time-code", pattern: "[0-9]{6}", maxLength: 6,
  title: "6 numbers", required: true, autoFocus: true,
} as const;

/** The 6 digit code from our emails: new accounts, sign-in and password reset. */
export function EmailCode({ email, purpose, next }: { email: string; purpose: "email" | "recovery"; next: string }) {
  const { run, isPending, result, setResult } = useAuth();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = String(new FormData(event.currentTarget).get("code"));
    if (await run((auth) => auth.verifyOtp({ email, token, type: purpose }))) goTo(next);
  }

  async function resend() {
    const sent = await run((auth) => purpose === "recovery" ? auth.resetPasswordForEmail(email) : sendSignInCode(auth, email));
    if (sent) setResult({ ok: true, message: "We sent a new code" });
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <Field label="6 digit code" {...codeInput} />
      <Message result={result} />
      <button className="button button-main" disabled={isPending}>Continue</button>
      <button type="button" className="link justify-self-start" onClick={resend} disabled={isPending}>Send a new code</button>
    </form>
  );
}

/** The code from an authenticator app, for accounts with two-step sign-in. */
export function AppCode({ next }: { next: string }) {
  const { run, isPending, result } = useAuth();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code"));
    const ok = await run(async (auth) => {
      const { data, error } = await auth.mfa.listFactors();
      const factor = data?.totp[0];
      if (error || !factor) return { error };
      return auth.mfa.challengeAndVerify({ factorId: factor.id, code });
    });
    if (ok) goTo(next);
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <Field label="Code from your app" {...codeInput} />
      <Message result={result} />
      <button className="button button-main" disabled={isPending}>Continue</button>
    </form>
  );
}
