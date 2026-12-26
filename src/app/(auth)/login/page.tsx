import Link from "next/link";
import { DemoButtons } from "@/components/auth/demo-buttons";
import { SignIn } from "@/components/auth/sign-in";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; problem?: string }> }) {
  const { next, problem } = await searchParams;
  return (
    <>
      <div>
        <h1>Welcome back</h1>
        <p className="mt-1.5 text-muted">
          New here? <Link href="/register" className="link">Create an account</Link>
        </p>
      </div>
      {process.env.DEMO_PASSWORD && (
        <section className="grid gap-3 rounded-2xl bg-leaf p-5 text-white">
          <h2 className="text-lg">Just looking? Try a demo account</h2>
          <DemoButtons className="button button-yolk button-small" />
          <p>Everyone and everything inside is made up.</p>
        </section>
      )}
      <SignIn next={next} problem={problem} />
    </>
  );
}
