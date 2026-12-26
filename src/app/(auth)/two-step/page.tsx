import { redirect } from "next/navigation";
import { AppCode } from "@/components/auth/code-form";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Two-step sign-in" };

export default async function TwoStepPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  const { next } = await searchParams;
  return (
    <>
      <div>
        <h1>One more step</h1>
        <p className="mt-1.5 text-muted">Open your authenticator app and type the 6 digit code for Campus Crave.</p>
      </div>
      <AppCode next={safeNext(next)} />
      <form action="/auth/sign-out" method="post"><button className="link">Use another account</button></form>
    </>
  );
}
