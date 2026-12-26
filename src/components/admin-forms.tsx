"use client";

import type { FormEvent } from "react";
import { recordRepayment, setLoan, setShopApproval } from "@/lib/actions/admin";
import { taka } from "@/lib/format";
import { ActionButton, Field, Message, useAction } from "./form";

export function ApproveButton({ shopId, name, isApproved }: { shopId: number; name: string; isApproved: boolean }) {
  return (
    <ActionButton action={() => setShopApproval(shopId, !isApproved)}
      confirm={isApproved ? `Pause ${name}? Students will not see it until you approve it again.` : undefined}
      className={`button button-small ${isApproved ? "button-danger" : "button-main"}`}>
      {isApproved ? "Pause" : "Approve"}<span className="sr-only"> {name}</span>
    </ActionButton>
  );
}

export function LoanForm({ customerId, isEnabled, limit }: { customerId: string; isEnabled: boolean; limit: number }) {
  const { run, isPending, result } = useAction();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(() => setLoan(customerId, form.has("enabled"), Number(form.get("limit"))));
  }
  return (
    <form onSubmit={submit} className="panel grid gap-4">
      <h2>Pay later</h2>
      <label className="flex items-center gap-3">
        <input type="checkbox" name="enabled" defaultChecked={isEnabled} className="size-5 accent-leaf" />
        <span className="font-semibold">Can eat now and pay later</span>
      </label>
      <Field label="Limit in taka" name="limit" type="number" inputMode="numeric" min={0} max={50000} defaultValue={limit} required />
      <Message result={result} />
      <button className="button button-main justify-self-start" disabled={isPending}>Save</button>
    </form>
  );
}

export function RepaymentForm({ customerId, balance }: { customerId: string; balance: number }) {
  const { run, isPending, result } = useAction();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    run(() => recordRepayment(customerId, Number(new FormData(element).get("amount"))), () => element.reset());
  }
  return (
    <form onSubmit={submit} className="panel grid gap-4">
      <h2>Paid back</h2>
      <p>This person owes <strong>{taka(balance)}</strong></p>
      <Message result={result} />
      {balance > 0 && (
        <>
          <Field label="Amount in taka" name="amount" type="number" inputMode="decimal" min={0.01} max={balance} step="0.01" required />
          <button className="button button-main justify-self-start" disabled={isPending}>Save payment</button>
        </>
      )}
    </form>
  );
}
