"use client";

import { useState, type FormEvent } from "react";
import { saveProfile } from "@/lib/actions/people";
import { saveShop } from "@/lib/actions/shop";
import { deletePhoto } from "@/lib/photo";
import type { Profile } from "@/lib/session";
import type { Tables } from "@/lib/supabase/types";
import { Field, Message, TextArea, useAction } from "./form";
import { PhotoField } from "./photo-field";

/** Deletes the old photo after the new one is saved. */
function cleanUp(oldPath: string | null, newPath: string | null) {
  if (oldPath && oldPath !== newPath) void deletePhoto(oldPath);
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const { run, isPending, result } = useAction();
  const [photo, setPhoto] = useState(profile.avatar_path);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(
      () => saveProfile({ full_name: String(form.get("name")), phone: String(form.get("phone")), avatar_path: photo }),
      () => cleanUp(profile.avatar_path, photo),
    );
  }
  return (
    <form onSubmit={submit} className="panel grid gap-4">
      <h2>About you</h2>
      <PhotoField label="Your photo" userId={profile.id} value={photo} onChange={setPhoto} canUpload={!profile.is_demo} />
      <Field label="Name" name="name" defaultValue={profile.full_name} autoComplete="name" maxLength={80} required />
      <Field label="Phone" name="phone" type="tel" inputMode="numeric" defaultValue={profile.phone ?? ""} placeholder="01XXXXXXXXX"
        hint="Shops see it when you order from them" />
      <Message result={result} />
      <button className="button button-main justify-self-start" disabled={isPending}>Save</button>
    </form>
  );
}

export function ShopForm({ shop, profile }: { shop: Tables<"shops">; profile: Profile }) {
  const { run, isPending, result } = useAction();
  const [logo, setLogo] = useState(shop.logo_path);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(
      () => saveShop({ name: String(form.get("name")), description: String(form.get("description")), logo_path: logo }),
      () => cleanUp(shop.logo_path, logo),
    );
  }
  return (
    <form onSubmit={submit} className="panel grid gap-4">
      <h2>Your shop</h2>
      <PhotoField label="Logo" userId={profile.id} value={logo} onChange={setLogo} canUpload={!profile.is_demo} />
      <Field label="Shop name" name="name" defaultValue={shop.name} maxLength={60} required />
      <TextArea label="What do you sell?" name="description" defaultValue={shop.description} maxLength={400} />
      <Message result={result} />
      <button className="button button-main justify-self-start" disabled={isPending}>Save shop</button>
    </form>
  );
}
