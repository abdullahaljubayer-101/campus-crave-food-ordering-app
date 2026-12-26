import { redirect } from "next/navigation";
import { EmailCode } from "@/components/auth/code-form";
import { safeNext } from "@/lib/safe-next";

export const metadata = { title: "Check your email" };

type Search = Promise<{ email?: string; for?: string; next?: string }>;

export default async function VerifyPage({ searchParams }: { searchParams: Search }) {
  const { email, for: purpose, next } = await searchParams;
  if (!email) redirect("/login");
  const isReset = purpose === "reset";
  return (
    <>
      <div>
        <h1>Check your email</h1>
        <p className="mt-1.5 text-muted">
          If <strong className="break-words text-ink">{email}</strong> belongs to an account, a 6 digit code is on its way.
          It works for 15 minutes.
        </p>
      </div>
      <EmailCode email={email} purpose={isReset ? "recovery" : "email"} next={isReset ? "/reset-password" : safeNext(next)} />
    </>
  );
}
