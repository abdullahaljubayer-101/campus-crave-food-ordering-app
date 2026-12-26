import Form from "next/form";
import Link from "next/link";
import { DemoButtons } from "@/components/auth/demo-buttons";
import { DishArt } from "@/components/dish-art";
import { ProductGrid } from "@/components/product-card";
import { Empty } from "@/components/ui";
import { getCategories, getFavoriteIds, getMenu, viewerOf, type MenuFilters } from "@/lib/data";
import { plural } from "@/lib/format";
import { getProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

type Search = Record<string, string | string[] | undefined>;

/** Reads the address bar. Anything odd is ignored. */
function readFilters(params: Search): MenuFilters {
  const text = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value.trim().slice(0, 80) || undefined : undefined;
  };
  const number = (key: string) => {
    const value = Number(text(key));
    return Number.isFinite(value) && value > 0 && value <= 1_000_000 ? value : undefined;
  };
  const sort = text("sort");
  const shop = number("shop");
  return {
    search: text("q"), category: text("category"), min: number("min"), max: number("max"),
    shop: shop && Number.isInteger(shop) ? shop : undefined,
    sort: sort === "price" || sort === "rating" ? sort : undefined,
  };
}

export default async function HomePage({ searchParams }: { searchParams: Promise<Search> }) {
  const filters = readFilters(await searchParams);
  const isFiltered = Object.values(filters).some(Boolean);
  const supabase = await createClient();
  const [profile, categories, items, favorites, { data: shops }] = await Promise.all([
    getProfile(), getCategories(), getMenu(filters), getFavoriteIds(),
    supabase.from("shops").select("id, name").eq("is_approved", true).order("name"),
  ]);

  const categoryLink = (category?: string) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...filters, category, search: undefined, q: filters.search })) {
      if (value) query.set(key, String(value));
    }
    return query.size ? `/?${query}#menu` : "/#menu";
  };
  const chip = "shrink-0 rounded-full px-4 py-2 font-semibold whitespace-nowrap";

  return (
    <main>
      {!isFiltered && <Hero showDemo={!profile && Boolean(process.env.DEMO_PASSWORD)} />}
      <div id="menu" className="page grid gap-7">
        {isFiltered && <h1>Menu</h1>}
        <nav aria-label="Categories" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {[undefined, ...categories.map((category) => category.name)].map((name) => (
            <Link key={name ?? "all"} href={categoryLink(name)} aria-current={filters.category === name ? "true" : undefined}
              className={`${chip} ${filters.category === name ? "bg-leaf text-white" : "bg-field hover:bg-leaf-soft"}`}>
              {name ?? "All food"}
            </Link>
          ))}
        </nav>

        {/* The key makes the fields start fresh when the address changes. */}
        <Form action="/" key={JSON.stringify(filters)} className="grid gap-3">
          {filters.category && <input type="hidden" name="category" value={filters.category} />}
          <div className="flex gap-2" role="search">
            <input name="q" type="search" defaultValue={filters.search} className="input max-w-md" aria-label="Search the menu" placeholder="Biryani, tea, burger" />
            <button className="button button-main">Search</button>
          </div>
          <details open={Boolean(filters.shop || filters.min || filters.max || filters.sort)}>
            <summary className="inline-flex min-h-11 items-center font-semibold text-leaf underline decoration-2 underline-offset-4">Filter and sort</summary>
            <div className="mt-2 grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-4">
              <div>
                <label htmlFor="shop" className="label">Shop</label>
                <select id="shop" name="shop" defaultValue={filters.shop ?? ""} className="input">
                  <option value="">All shops</option>
                  {shops?.map((shop) => <option key={shop.id} value={shop.id}>{shop.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="sort" className="label">Sort by</label>
                <select id="sort" name="sort" defaultValue={filters.sort ?? ""} className="input">
                  <option value="">Shop</option>
                  <option value="price">Lowest price</option>
                  <option value="rating">Best rating</option>
                </select>
              </div>
              <div>
                <label htmlFor="min" className="label">From ৳</label>
                <input id="min" name="min" type="number" min={0} inputMode="numeric" defaultValue={filters.min} className="input" />
              </div>
              <div>
                <label htmlFor="max" className="label">To ৳</label>
                <input id="max" name="max" type="number" min={0} inputMode="numeric" defaultValue={filters.max} className="input" />
              </div>
            </div>
          </details>
        </Form>

        {isFiltered && (
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1" role="status">
            <strong>{plural(items.length, "result")}</strong>
            <Link href="/#menu" className="link">Clear all</Link>
          </p>
        )}
        {items.length > 0
          ? <ProductGrid items={items} favorites={favorites} viewer={viewerOf(profile)} />
          : <Empty title="Nothing matches" text="Try another word, or a wider price range." href="/#menu" action="Show all food" />}
      </div>
    </main>
  );
}

function Hero({ showDemo }: { showDemo: boolean }) {
  return (
    <section className="overflow-hidden bg-leaf text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-x-10 px-4 sm:px-6 md:grid-cols-[1fr_1.05fr]">
        <div className="grid justify-items-start gap-5 pt-11 pb-8 md:py-20">
          <h1 className="!text-[clamp(2.4rem,1.7rem+3.2vw,3.9rem)] leading-[1.02]">Skip the canteen line</h1>
          <p className="max-w-md text-xl text-leaf-soft">
            Order from any shop on campus, go to class, and collect your food when it is ready.
          </p>
          {showDemo ? (
            <div className="grid gap-2.5">
              <p className="font-semibold">Try it with a demo account:</p>
              <DemoButtons />
            </div>
          ) : (
            <Link href="#menu" className="button button-yolk">See the menu</Link>
          )}
        </div>
        <div className="relative -mx-4 h-60 sm:mx-0 md:h-full md:min-h-[27rem]" aria-hidden="true">
          <DishArt name="biryani" withField={false} className="absolute top-0 left-[23%] w-[54%] md:top-[14%] md:left-[14%] md:w-[72%]" />
          <DishArt name="noodles" withField={false} className="absolute -top-[14%] -right-[12%] w-[40%] md:-top-[9%] md:-right-[16%] md:w-[52%]" />
          <DishArt name="tea" withField={false} className="absolute -bottom-[9%] -left-[8%] w-[37%] md:-bottom-[10%] md:-left-[9%] md:w-[42%]" />
          <DishArt name="roshogolla" withField={false} className="absolute -right-[7%] -bottom-[14%] w-[36%] md:-right-[12%] md:-bottom-[7%] md:w-[45%]" />
          <DishArt name="lemonade" withField={false} className="absolute top-[2%] -left-[5%] w-[30%] md:-top-[8%] md:left-0 md:w-[33%]" />
        </div>
      </div>
    </section>
  );
}
