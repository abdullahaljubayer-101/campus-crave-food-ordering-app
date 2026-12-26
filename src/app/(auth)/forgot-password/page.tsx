import Link from "next/link";
import { ForgotPassword } from "@/components/auth/password-forms";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <div>
        <h1>Forgot your password?</h1>
        <p className="mt-1.5 text-muted">
          We will email you a code to choose a new one. <Link href="/login" className="link">Back to sign in</Link>
        </p>
      </div>
      <ForgotPassword />
    </>
  );
}
