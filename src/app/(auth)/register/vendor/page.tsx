import Link from "next/link";
import { SignUp } from "@/components/auth/sign-up";

export const metadata = { title: "Open a shop" };

export default function VendorRegisterPage() {
  return (
    <>
      <div>
        <h1>Open your shop</h1>
        <p className="mt-1.5 text-muted">
          An admin checks every new shop before students can see it.{" "}
          <Link href="/register" className="link">I want to order food</Link>
        </p>
      </div>
      <SignUp type="vendor" />
    </>
  );
}
