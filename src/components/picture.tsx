import { photoUrl } from "@/lib/format";
import { DishArt } from "./dish-art";

/** The photo of a product, or a drawing when there is none. */
export function Picture({ path, art, name, className = "" }: {
  path: string | null; art: string | null; name: string; className?: string;
}) {
  if (!path) return <DishArt name={art} className={className} />;
  // eslint-disable-next-line @next/next/no-img-element -- photos are already small and served by Supabase's CDN
  return <img src={photoUrl(path)} alt={name} loading="lazy" className={`object-cover ${className}`} />;
}

const avatarColors = ["bg-leaf", "bg-pond", "bg-chilli", "bg-[#8a5a06]"];

/** A round photo, or the first letter of the name. */
export function Avatar({ path, name, className = "size-11 text-lg" }: { path: string | null; name: string; className?: string }) {
  if (path) {
    // eslint-disable-next-line @next/next/no-img-element -- same as above
    return <img src={photoUrl(path)} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />;
  }
  const color = avatarColors[(name.codePointAt(0) ?? 0) % avatarColors.length];
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-bold text-white ${color} ${className}`}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
