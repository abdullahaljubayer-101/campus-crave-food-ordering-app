"use client";

import { Message, useAction } from "@/components/form";
import { signInAsDemo } from "@/lib/actions/people";

const roles = [
  { role: "customer", label: "Customer" },
  { role: "vendor", label: "Vendor" },
  { role: "admin", label: "Admin" },
] as const;

/** Lets visitors look around without an account. */
export function DemoButtons({ className = "button button-yolk" }: { className?: string }) {
  const { run, isPending, result } = useAction();
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        {roles.map(({ role, label }) => (
          <button key={role} type="button" className={className} disabled={isPending} onClick={() => run(() => signInAsDemo(role))}>
            {label}
          </button>
        ))}
      </div>
      <Message result={result} />
    </div>
  );
}
