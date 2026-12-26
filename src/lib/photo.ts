import { createClient } from "./supabase/client";

const maxSide = 1000;

/**
 * Makes a photo smaller in the browser and uploads it.
 * Drawing it again also removes hidden details, like where it was taken.
 */
export async function uploadPhoto(file: File, userId: string): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Use a JPG, PNG or WebP photo");
  if (file.size > 15 * 1024 * 1024) throw new Error("This photo is too big. Use one under 15 MB.");

  const image = await createImageBitmap(file).catch(() => null);
  if (!image) throw new Error("This photo could not be opened");
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d")!;
  // JPG has no transparency, so see-through parts become white.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("This photo could not be opened");

  const path = `${userId}/${crypto.randomUUID()}.jpg`;
  const { error } = await createClient().storage.from("photos").upload(path, blob, { contentType: "image/jpeg" });
  if (error) throw new Error("The photo was not uploaded. Please try again.");
  return path;
}

/** Photos that are not used any more are removed, so the free storage does not fill up. */
export const deletePhoto = (path: string) => createClient().storage.from("photos").remove([path]);
