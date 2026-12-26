"use client";

import { useState, type FormEvent } from "react";
import { deleteProduct, saveProduct, setProductAvailable } from "@/lib/actions/shop";
import type { MenuItem } from "@/lib/data";
import { deletePhoto } from "@/lib/photo";
import { ActionButton, Field, Message, TextArea, useAction } from "./form";
import { PhotoField } from "./photo-field";

export function ProductForm({ product, categories, userId, isDemo }: {
  product?: MenuItem; categories: { id: number; name: string }[]; userId: string; isDemo: boolean;
}) {
  const { run, isPending, result } = useAction();
  const [photo, setPhoto] = useState(product?.image_path ?? null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const oldPhoto = product?.image_path;
    run(async () => {
      const saved = await saveProduct({
        id: product?.id ?? null, name: String(form.get("name")), description: String(form.get("description")),
        price: String(form.get("price")), isAvailable: form.has("available"), imagePath: photo,
        categories: form.getAll("categories").map(Number),
      });
      if (saved.ok && oldPhoto && oldPhoto !== photo) void deletePhoto(oldPhoto);
      return saved;
    }, "/vendor/products");
  }
  return (
    <form onSubmit={submit} className="panel grid max-w-2xl gap-5">
      <PhotoField label="Photo" userId={userId} value={photo} onChange={setPhoto} art={product?.art} canUpload={!isDemo} />
      <Field label="Name" name="name" defaultValue={product?.name} maxLength={80} required />
      <TextArea label="Description" name="description" defaultValue={product?.description} maxLength={600} required />
      <Field label="Price in taka" name="price" type="number" inputMode="decimal" min={1} max={100000} step="0.01" defaultValue={product?.price} required />
      <fieldset>
        <legend className="label">Categories</legend>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <label key={category.id} className="cursor-pointer rounded-full bg-field px-4 py-2 font-semibold has-checked:bg-leaf has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-pond">
              <input type="checkbox" name="categories" value={category.id} defaultChecked={product?.categories.includes(category.name)} className="sr-only" />
              {category.name}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-center gap-3">
        <input type="checkbox" name="available" defaultChecked={product?.is_available ?? true} className="size-5 accent-leaf" />
        <span className="font-semibold">Students can order it now</span>
      </label>
      <Message result={result} />
      <div className="flex flex-wrap gap-2">
        <button className="button button-main" disabled={isPending}>Save</button>
        {product && (
          <ActionButton after="/vendor/products" confirm={`Delete ${product.name}? This cannot be undone.`} className="button button-danger"
            action={async () => {
              const deleted = await deleteProduct(product.id);
              if (deleted.ok && product.image_path) void deletePhoto(product.image_path);
              return deleted;
            }}>
            Delete
          </ActionButton>
        )}
      </div>
    </form>
  );
}

export function AvailableButton({ id, name, isAvailable }: { id: number; name: string; isAvailable: boolean }) {
  return (
    <ActionButton action={() => setProductAvailable(id, !isAvailable)}>
      {isAvailable ? "Mark as sold out" : "Mark as available"}<span className="sr-only">: {name}</span>
    </ActionButton>
  );
}
