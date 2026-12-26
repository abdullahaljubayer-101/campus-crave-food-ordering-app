import type { ReactNode } from "react";
import type { Profile } from "@/lib/session";
import { ProfileForm } from "./account-forms";
import { Security } from "./auth/security";
import { PageTitle } from "./ui";

/** Account settings. All three roles use it, vendors add their shop form. */
export function AccountPage({ profile, children }: { profile: Profile; children?: ReactNode }) {
  return (
    <>
      <PageTitle title="Account" text={profile.email}>
        <form action="/auth/sign-out" method="post"><button className="button button-quiet">Sign out</button></form>
      </PageTitle>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <ProfileForm profile={profile} />
        {children}
      </div>
      <h2 className="mt-10 mb-4">Sign-in and security</h2>
      {profile.is_demo ? (
        <p className="rounded-2xl bg-field p-5">
          This is a shared demo account, so its sign-in settings are locked. Your own account can change its password and email,
          turn on two-step sign-in, add passkeys and sign out other devices.
        </p>
      ) : <Security email={profile.email} />}
    </>
  );
}
