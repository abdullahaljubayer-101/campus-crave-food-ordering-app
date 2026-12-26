"use client";

import type { FormEvent } from "react";
import { Field, Message } from "@/components/form";
import { firstIssue, password as passwordRule } from "@/lib/validation";
import { goTo, useAuth } from "./use-auth";

export function ForgotPassword() {
  const { run, isPending, result } = useAuth();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    if (await run((auth) => auth.resetPasswordForEmail(email))) goTo(`/verify?for=reset&email=${encodeURIComponent(email)}`);
  }
  return (
    <form onSubmit={submit} className="grid gap-4">
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Message result={result} />
      <button className="button button-main" disabled={isPending}>Email me a code</button>
    </form>
  );
}

/** Used after a reset code, and in the account settings where the old password is needed too. */
export function NewPassword({ askCurrent }: { askCurrent: boolean }) {
  const { run, isPending, result, setResult } = useAuth();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const password = String(form.get("password"));
    const rule = passwordRule.safeParse(password);
    if (!rule.success) return setResult({ ok: false, message: firstIssue(rule.error) });
    if (password !== form.get("repeat")) return setResult({ ok: false, message: "The two passwords are different" });

    const ok = await run(async (auth) => {
      const change = await auth.updateUser({
        password, ...(askCurrent ? { current_password: String(form.get("current")) } : {}),
      });
      // Whoever knew the old password is signed out everywhere else.
      if (!change.error) await auth.signOut({ scope: "others" });
      return change;
    });
    if (!ok) return;
    if (!askCurrent) return goTo("/auth/home");
    element.reset();
    setResult({ ok: true, message: "Password changed. Other devices are signed out." });
  }
  return (
    <form onSubmit={submit} className="grid gap-4">
      {askCurrent && <Field label="Current password" name="current" type="password" autoComplete="current-password" required />}
      <Field label="New password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters, with letters and numbers" required />
      <Field label="New password again" name="repeat" type="password" autoComplete="new-password" required />
      <Message result={result} />
      <button className="button button-main justify-self-start" disabled={isPending}>Change password</button>
    </form>
  );
}
