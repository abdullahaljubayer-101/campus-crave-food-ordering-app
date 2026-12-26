"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { Field, Message } from "@/components/form";
import { customerSignUp, firstIssue, vendorSignUp } from "@/lib/validation";
import { GoogleButton } from "./sign-in";
import { goTo, useAuth } from "./use-auth";

export function SignUp({ type }: { type: "customer" | "vendor" }) {
  const { run, isPending, result, setResult } = useAuth();
  const isVendor = type === "vendor";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const input = isVendor ? vendorSignUp.safeParse(values) : customerSignUp.safeParse(values);
    if (!input.success) return setResult({ ok: false, message: firstIssue(input.error) });
    if (values.password !== values.repeat) return setResult({ ok: false, message: "The two passwords are different" });

    const { fullName, email, phone, password } = input.data;
    const ok = await run((auth) => auth.signUp({
      email, password,
      options: {
        data: {
          account_type: type, full_name: fullName, phone,
          ...("shopName" in input.data ? { shop_name: input.data.shopName } : {}),
        },
      },
    }));
    if (ok) goTo(`/verify?email=${encodeURIComponent(email)}`);
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      {isVendor && <Field label="Shop name" name="shopName" maxLength={60} required />}
      <Field label="Your name" name="fullName" autoComplete="name" maxLength={80} required />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Phone" name="phone" type="tel" autoComplete="tel-national" inputMode="numeric" placeholder="01XXXXXXXXX" required />
      <Field label="Password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters, with letters and numbers" required />
      <Field label="Password again" name="repeat" type="password" autoComplete="new-password" required />
      <label className="flex items-start gap-3">
        <input type="checkbox" required className="mt-1 size-5 shrink-0 accent-leaf" />
        <span>I agree to the <Link href="/terms" target="_blank" className="link">terms</Link></span>
      </label>
      <Message result={result} />
      <button className="button button-main" disabled={isPending}>Create account</button>
      {!isVendor && process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN === "true" && <GoogleButton next="/" />}
    </form>
  );
}
