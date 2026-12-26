import type { ReactNode } from "react";
import { DishArt } from "@/components/dish-art";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <main className="mx-auto flex w-full max-w-md flex-col gap-9 px-5 py-8">
        <Logo />
        {children}
      </main>
      <div className="hidden grid-cols-3 grid-rows-4 overflow-hidden lg:sticky lg:top-0 lg:grid lg:h-dvh" aria-hidden="true">
        {["biryani", "soup", "pizza", "lemonade", "burger", "thali", "noodles", "tea", "fish", "fries", "doi", "roshogolla"].map((dish) => (
          <DishArt key={dish} name={dish} className="size-full" />
        ))}
      </div>
    </div>
  );
}
