"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type ComponentProps, type ReactNode } from "react";
import type { ActionResult } from "@/lib/result";

/** An input with its label. Every form in the app uses it. */
export function Field({ label, hint, ...input }: { label: string; hint?: string } & ComponentProps<"input">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} className="input" aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
      {hint && <p id={`${id}-hint`} className="mt-1 text-muted">{hint}</p>}
    </div>
  );
}

export function TextArea({ label, ...input }: { label: string } & ComponentProps<"textarea">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <textarea id={id} rows={4} className="input" {...input} />
    </div>
  );
}

export function Message({ result }: { result: ActionResult | null }) {
  return (
    <p role="status" className={result?.message
      ? `rounded-xl px-4 py-2.5 font-medium ${result.ok ? "bg-leaf-soft text-leaf" : "bg-chilli-soft text-chilli"}`
      : "sr-only"}>
      {result?.message}
    </p>
  );
}

/** Runs one server action at a time and remembers how it went. */
export function useAction() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  function run(action: () => Promise<ActionResult>, onDone?: string | (() => void)) {
    setResult(null);
    startTransition(async () => {
      try {
        const next = await action();
        setResult(next);
        if (next?.ok && typeof onDone === "string") router.push(onDone);
        if (next?.ok && typeof onDone === "function") onDone();
      } catch (error) {
        // Next.js moves to another page by throwing, so let that through.
        if (error instanceof Error && "digest" in error) throw error;
        setResult({ ok: false, message: "No connection. Please try again." });
      }
    });
  }
  return { run, isPending, result, setResult };
}

/** A button that runs a server action, with an optional "are you sure?". */
export function ActionButton({ action, confirm, after, className = "button button-quiet button-small", children }: {
  action: () => Promise<ActionResult>; confirm?: string; after?: string; className?: string; children: ReactNode;
}) {
  const { run, isPending, result } = useAction();
  return (
    <span className="inline-flex flex-col items-start gap-1.5">
      <button type="button" className={className} disabled={isPending}
        onClick={() => { if (!confirm || window.confirm(confirm)) run(action, after); }}>
        {children}
      </button>
      {result && !result.ok && <Message result={result} />}
    </span>
  );
}
