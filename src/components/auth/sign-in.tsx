"use client";

import { KeyRound } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Field, Message } from "@/components/form";
import { safeNext } from "@/lib/safe-next";
import { goTo, sendSignInCode, useAuth } from "./use-auth";

export function SignIn({ next, problem }: { next?: string; problem?: string }) {
  const { run, isPending, result, setResult } = useAuth();
  const [withCode, setWithCode] = useState(false);
  const after = safeNext(next);
  const twoStep = `/two-step?next=${encodeURIComponent(after)}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();

    if (withCode) {
      const sent = await run((auth) => sendSignInCode(auth, email));
      if (sent) goTo(`/verify?email=${encodeURIComponent(email)}&next=${encodeURIComponent(after)}`);
      return;
    }
    let needsCode = false;
    const ok = await run(async (auth) => {
      const { error } = await auth.signInWithPassword({ email, password: String(form.get("password")) });
      if (error?.code === "email_not_confirmed") {
        await sendSignInCode(auth, email);
        goTo(`/verify?email=${encodeURIComponent(email)}`);
      }
      if (!error) {
        const { data } = await auth.mfa.getAuthenticatorAssuranceLevel();
        needsCode = data?.nextLevel === "aal2" && data.currentLevel !== "aal2";
      }
      return { error };
    });
    if (ok) goTo(needsCode ? twoStep : after);
  }

  return (
    <div className="grid gap-5">
      {problem === "link" && !result && (
        <Message result={{ ok: false, message: "This link is old or was already used. Please sign in, or ask for a new one." }} />
      )}
      <form onSubmit={submit} className="grid gap-4">
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        {!withCode && (
          <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        )}
        <Message result={result} />
        <button className="button button-main" disabled={isPending}>{withCode ? "Email me a code" : "Sign in"}</button>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-2">
          <button type="button" className="link" onClick={() => { setWithCode(!withCode); setResult(null); }}>
            {withCode ? "Use my password" : "Sign in with an email code"}
          </button>
          {!withCode && <Link href="/forgot-password" className="link">Forgot password?</Link>}
        </div>
      </form>
      <div className="grid gap-2.5 border-t border-line pt-5">
        <button type="button" className="button button-quiet" disabled={isPending}
          onClick={async () => { if (await run((auth) => auth.signInWithPasskey())) goTo(after); }}>
          <KeyRound className="size-5" aria-hidden="true" /> Sign in with a passkey
        </button>
        {process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN === "true" && <GoogleButton next={after} />}
      </div>
    </div>
  );
}

export function GoogleButton({ next }: { next: string }) {
  const { run, isPending, result } = useAuth();
  return (
    <>
      <button type="button" className="button button-quiet" disabled={isPending}
        onClick={() => run((auth) => auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
        }))}>
        Continue with Google
      </button>
      <Message result={result} />
    </>
  );
}
