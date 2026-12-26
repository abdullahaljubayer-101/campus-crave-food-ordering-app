"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Field, Message } from "@/components/form";
import { Badge } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { NewPassword } from "./password-forms";
import { useAuth } from "./use-auth";

/** Everything about signing in: password, email, two-step codes, passkeys and other devices. */
export function Security({ email }: { email: string }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="panel grid content-start gap-4">
        <h2>Password</h2>
        <NewPassword askCurrent />
      </section>
      <div className="grid content-start gap-5">
        <TwoStep />
        <Passkeys />
        <ChangeEmail email={email} />
        <OtherDevices />
      </div>
    </div>
  );
}

function TwoStep() {
  const { run, isPending, result, setResult } = useAuth();
  const [activeId, setActiveId] = useState<string | null>();
  const [setup, setSetup] = useState<{ id: string; qr: string; secret: string } | null>(null);

  async function load() {
    const { data } = await createClient().auth.mfa.listFactors();
    setActiveId(data?.totp[0]?.id ?? null);
  }
  useEffect(() => {
    createClient().auth.mfa.listFactors().then(({ data }) => setActiveId(data?.totp[0]?.id ?? null));
  }, []);

  const start = () => run(async (auth) => {
    // An unfinished setup would block a new one.
    const { data: factors } = await auth.mfa.listFactors();
    for (const factor of factors?.all ?? []) {
      if (factor.status === "unverified") await auth.mfa.unenroll({ factorId: factor.id });
    }
    const { data, error } = await auth.mfa.enroll({ factorType: "totp", issuer: "Campus Crave", friendlyName: `App ${Date.now()}` });
    if (data) setSetup({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    return { error };
  });

  async function finish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code"));
    if (!setup || !(await run((auth) => auth.mfa.challengeAndVerify({ factorId: setup.id, code })))) return;
    setSetup(null);
    await load();
    setResult({ ok: true, message: "Two-step sign-in is on" });
  }

  async function turnOff() {
    if (!activeId || !window.confirm("Turn off two-step sign-in?")) return;
    if (!(await run((auth) => auth.mfa.unenroll({ factorId: activeId })))) return;
    await load();
    setResult({ ok: true, message: "Two-step sign-in is off" });
  }

  return (
    <section className="panel grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2>Two-step sign-in</h2>
        {activeId !== undefined && <Badge tone={activeId ? "green" : "plain"}>{activeId ? "On" : "Off"}</Badge>}
      </div>
      <p className="text-muted">Ask for a code from an app like Google Authenticator after the password.</p>
      {setup && (
        <form onSubmit={finish} className="grid gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small QR code made for this visitor */}
          <img src={setup.qr} alt="QR code for your authenticator app" className="size-44 rounded-xl border border-line bg-white p-2" />
          <p className="text-muted">Cannot scan it? Type this key: <strong className="break-all text-ink">{setup.secret}</strong></p>
          <Field label="Code from the app" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
          <button className="button button-main justify-self-start" disabled={isPending}>Turn on</button>
        </form>
      )}
      <Message result={result} />
      {activeId === null && !setup && (
        <button type="button" onClick={start} disabled={isPending} className="button button-quiet justify-self-start">Set up</button>
      )}
      {activeId && (
        <button type="button" onClick={turnOff} disabled={isPending} className="button button-danger justify-self-start">Turn off</button>
      )}
    </section>
  );
}

type Passkey = { id: string; friendly_name?: string; created_at: string };

function Passkeys() {
  const { run, isPending, result, setResult } = useAuth();
  const [passkeys, setPasskeys] = useState<Passkey[]>([]);

  async function load() {
    const { data } = await createClient().auth.passkey.list();
    setPasskeys(data ?? []);
  }
  useEffect(() => {
    createClient().auth.passkey.list().then(({ data }) => setPasskeys(data ?? []));
  }, []);

  async function add() {
    if (!(await run((auth) => auth.registerPasskey()))) return;
    await load();
    setResult({ ok: true, message: "Passkey added" });
  }
  async function remove(id: string) {
    if (!window.confirm("Remove this passkey?")) return;
    if (await run((auth) => auth.passkey.delete({ passkeyId: id }))) await load();
  }

  return (
    <section className="panel grid gap-3">
      <h2>Passkeys</h2>
      <p className="text-muted">Sign in with your fingerprint, face or screen lock.</p>
      {passkeys.length > 0 && (
        <ul className="grid gap-2">
          {passkeys.map((passkey) => (
            <li key={passkey.id} className="flex items-center justify-between gap-3 rounded-xl bg-field px-4 py-2">
              <span>{passkey.friendly_name || "Passkey"}, <span className="text-muted">added {formatDate(passkey.created_at)}</span></span>
              <button type="button" className="link" disabled={isPending} onClick={() => remove(passkey.id)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <Message result={result} />
      <button type="button" onClick={add} disabled={isPending} className="button button-quiet justify-self-start">Add a passkey</button>
    </section>
  );
}

function ChangeEmail({ email }: { email: string }) {
  const { run, isPending, result, setResult } = useAuth();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const next = String(new FormData(element).get("email")).trim();
    if (!(await run((auth) => auth.updateUser({ email: next })))) return;
    element.reset();
    setResult({ ok: true, message: "Open the links we sent to your old and your new email" });
  }
  return (
    <section className="panel">
      <form onSubmit={submit} className="grid gap-3">
        <h2>Email</h2>
        <p className="break-words text-muted">You sign in with {email}</p>
        <Field label="New email" name="email" type="email" autoComplete="email" required />
        <Message result={result} />
        <button className="button button-quiet justify-self-start" disabled={isPending}>Change email</button>
      </form>
    </section>
  );
}

function OtherDevices() {
  const { run, isPending, result, setResult } = useAuth();
  return (
    <section className="panel grid gap-3">
      <h2>Other devices</h2>
      <p className="text-muted">Lost a phone or used a shared computer? Sign out everywhere except here.</p>
      <Message result={result} />
      <button type="button" disabled={isPending} className="button button-quiet justify-self-start"
        onClick={async () => {
          if (await run((auth) => auth.signOut({ scope: "others" }))) setResult({ ok: true, message: "All other devices are signed out" });
        }}>
        Sign out other devices
      </button>
    </section>
  );
}
