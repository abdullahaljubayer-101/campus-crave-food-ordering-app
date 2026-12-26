import Link from "next/link";
import type { MenuItem } from "@/lib/data";
import { taka } from "@/lib/format";
import { Picture } from "./picture";
import { Badge, Rating } from "./ui";

export function ProductTable({ items, showShop = false }: { items: MenuItem[]; showShop?: boolean }) {
  if (items.length === 0) return <p className="text-muted">No food found.</p>;
  return (
    <table className="table">
      <thead><tr><th>Food</th>{showShop && <th>Shop</th>}<th>Categories</th><th>Rating</th><th>Status</th><th className="number">Price</th></tr></thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id}>
            <td><span className="flex items-center gap-3"><Picture path={item.image_path} art={item.art} name="" className="size-12 shrink-0 rounded-lg" /><Link href={`/product/${item.id}`} className="link">{item.name}</Link></span></td>
            {showShop && <td data-label="Shop"><Link href={`/admin/vendors/${item.shop_id}`} className="link">{item.shop_name}</Link></td>}
            <td data-label="Categories">{item.categories.join(", ")}</td>
            <td data-label="Rating"><Rating average={item.rating_average} count={item.rating_count} /></td>
            <td data-label="Status">{item.is_available ? <Badge tone="green">Available</Badge> : <Badge tone="red">Sold out</Badge>}</td>
            <td data-label="Price" className="number">{taka(item.price)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
