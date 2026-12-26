import Link from "next/link";
import { SignUp } from "@/components/auth/sign-up";

export const metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <>
      <div>
        <h1>Create your account</h1>
        <p className="mt-1.5 text-muted">
          Already have one? <Link href="/login" className="link">Sign in</Link>. Selling food?{" "}
          <Link href="/register/vendor" className="link">Open a shop</Link>
        </p>
      </div>
      <SignUp type="customer" />
    </>
  );
}
