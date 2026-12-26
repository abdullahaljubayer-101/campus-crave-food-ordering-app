"use client";

import { useId, useState } from "react";
import { uploadPhoto } from "@/lib/photo";
import { Picture } from "./picture";

/** Picks and uploads one photo. The form saves the path. */
export function PhotoField({ label, userId, value, onChange, art = null, canUpload }: {
  label: string; userId: string; value: string | null; onChange: (path: string | null) => void; art?: string | null; canUpload: boolean;
}) {
  const id = useId();
  const [state, setState] = useState<{ isUploading: boolean; problem: string }>({ isUploading: false, problem: "" });

  async function pick(file: File | undefined) {
    if (!file) return;
    setState({ isUploading: true, problem: "" });
    try {
      onChange(await uploadPhoto(file, userId));
      setState({ isUploading: false, problem: "" });
    } catch (error) {
      setState({ isUploading: false, problem: error instanceof Error ? error.message : "Please try again" });
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Picture path={value} art={art} name="" className="size-28 rounded-2xl" />
      <div className="grid flex-1 basis-52 gap-2">
        <label htmlFor={id} className="font-semibold">{label}</label>
        {canUpload ? (
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={state.isUploading}
            onChange={(event) => { void pick(event.target.files?.[0]); event.target.value = ""; }}
            className="w-full file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-lg file:border-0 file:bg-field file:px-4 file:font-semibold file:text-leaf" />
        ) : <p className="text-muted">Photos are turned off in the demo.</p>}
        <p role="status" className={state.problem ? "font-medium text-chilli" : "text-muted"}>{state.isUploading ? "Uploading" : state.problem}</p>
        {value && canUpload && <button type="button" className="link justify-self-start" onClick={() => onChange(null)}>Remove photo</button>}
      </div>
    </div>
  );
}
