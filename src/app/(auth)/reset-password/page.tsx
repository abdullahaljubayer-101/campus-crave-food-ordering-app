import { redirect } from "next/navigation";
import { NewPassword } from "@/components/auth/password-forms";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "New password" };

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/forgot-password");
  return (
    <>
      <h1>Choose a new password</h1>
      <NewPassword askCurrent={false} />
    </>
  );
}
