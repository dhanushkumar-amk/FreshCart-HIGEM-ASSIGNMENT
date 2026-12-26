"use client";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import {
  ArrowRight,
  Plus,
  Heart,
  Leaf,
  ChefHat,
  Wallet,
  ShoppingBasket,
  Carrot,
  Milk,
  Wheat,
  Bean,
  CookingPot,
  Cookie,
  CupSoda,
  Sandwich,
  SprayCan,
} from "lucide-react";
import { useStore } from "./store-provider";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Separator } from "./ui/separator";
import { price, type Product } from "@/lib/domain";
import { money } from "@/lib/utils";
import { api } from "@/lib/api";
export function ProductImage({ product }: { product: Product }) {
  return (
    <img
      ref={(node) => {
        if (node?.complete && node.naturalWidth === 0)
          node.src = "/products/fallback.svg";
      }}
      src={product.imagePath}
      alt={product.name}
      width={320}
      height={260}
      loading="lazy"
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = "/products/fallback.svg";
      }}
    />
  );
}
export function ProductCard({ product: p }: { product: Product }) {
  const s = useStore(),
    { data: session } = useSession(),
    router = useRouter();
  const [packId, setPack] = useState(p.variants[0]?.id);
  const pack = p.variants.find((v) => v.id === packId);
  const catName = s.categories.find((c) => c.id === p.categoryId)?.name;
  if (!pack) return null;
  return (
    <Card className="group relative flex flex-col overflow-hidden rounded-2xl border-border bg-white shadow-none transition-all hover:border-slate-300 hover:shadow-md">
      <div className="relative p-2.5 pb-0">
        <Link
          className="relative block aspect-4/3 overflow-hidden rounded-xl bg-slate-100"
          href={`/products/${p.slug}`}
        >
          <ProductImage product={p} />
          {pack.stock <= 0 && (
            <Badge
              variant="destructive"
              className="absolute bottom-2 left-2 text-[11px]"
            >
              Out of stock
            </Badge>
          )}
          {pack.stock > 0 && pack.stock <= 5 && (
            <Badge
              variant="secondary"
              className="absolute bottom-2 left-2 bg-amber-100 text-amber-800 border-amber-200 text-[11px]"
            >
              Only {pack.stock} left
            </Badge>
          )}
        </Link>
        <button
          type="button"
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-slate-200/80 bg-white/90 text-slate-600 shadow-xs backdrop-blur-sm transition-colors hover:bg-white hover:text-rose-600"
          aria-label={`Save ${p.name} to wishlist`}
          onClick={() => {
            if (!session) {
              router.push("/login");
              return;
            }
            void api(`wishlist/${p.id}`, "PUT", {})
              .then(() => s.notify("Added to wishlist"))
              .catch((e) => s.notify(e.message));
          }}
        >
          <Heart size={15} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4 pt-3">
        {catName && (
          <span className="w-fit rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
            {catName}
          </span>
        )}
        <Link href={`/products/${p.slug}`} className="block">
          <h3 className="m-0 text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-emerald-700">
            {p.name}
          </h3>
        </Link>
        <select
          aria-label={`${p.name} pack size`}
          value={packId}
          onChange={(e) => setPack(e.target.value)}
          className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-emerald-600"
        >
          {p.variants.map((v) => (
            <option
              key={v.id}
              value={v.id}
              disabled={!v.active || v.stock === 0}
            >
              {v.packSize} {v.unit.toLowerCase()}
              {v.stock === 0 ? " — unavailable" : ""}
            </option>
          ))}
        </select>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="min-w-0">
            <strong className="block text-base font-bold tabular-nums text-slate-900">
              {money(price(pack))}
            </strong>
            {pack.salePaise !== null && (
              <del className="block text-xs tabular-nums text-slate-400">
                {money(pack.pricePaise)}
              </del>
            )}
          </div>
          <Button
            aria-label={`Add ${p.name} to cart`}
            disabled={s.busy || !pack.active || pack.stock === 0}
            onClick={() => {
              void s.add(pack.id).catch(() => {});
            }}
            className="h-9 rounded-lg px-3.5 text-xs font-semibold"
          >
            <Plus size={15} /> Add
          </Button>
        </div>
      </div>
    </Card>
  );
}
const icons = [
  Carrot,
  Milk,
  Wheat,
  Bean,
  CookingPot,
  Sandwich,
  Cookie,
  CupSoda,
  ChefHat,
  SprayCan,
];
export function Home() {
  const s = useStore();
  const topRecipes = s.recipes.slice(0, 3);
  const staples = ["tomato", "everyday-rice", "milk", "onion"]
    .map((slug) => s.products.find((p) => p.slug === slug))
    .filter((p): p is Product => !!p);
  const produce = s.products.filter((p) => p.categoryId === "produce").slice(0, 4);
  const grains = s.products.filter((p) => p.categoryId === "grains").slice(0, 4);
  const snacks = s.products.filter((p) => p.categoryId === "snacks").slice(0, 4);

  return (
    <div id="content" className="container py-8 space-y-12">
      {/* Clean, structured storefront hero */}
      <section className="grid gap-8 lg:grid-cols-12 items-center rounded-2xl border border-border bg-white p-6 sm:p-10 shadow-xs">
        <div className="lg:col-span-7 space-y-5">
          <Badge variant="secondary" className="bg-emerald-50 text-emerald-800 border-emerald-200 font-medium px-3 py-1">
            <Leaf size={14} className="mr-1.5" /> FreshCart Grocery &amp; Meal Planner
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1] m-0">
            Good food, planned to the exact pack
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed m-0">
            Shop everyday groceries, convert any recipe into a ready-to-buy pack list, and compare smart swaps against your weekly budget.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link className="button" href="/shop">
              Shop all groceries <ArrowRight size={16} />
            </Link>
            <Link className="button secondary" href="/recipes">
              <ChefHat size={16} /> Browse recipes
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShoppingBasket size={15} className="text-emerald-600" /> 100+ fresh essentials
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ChefHat size={15} className="text-orange-600" /> Auto-rounded pack sizes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wallet size={15} className="text-blue-600" /> Whole-basket budget meter
            </span>
          </div>
        </div>

        {/* Interactive shadcn Card + Tabs for Recipe Quick-Shop */}
        <div className="lg:col-span-5">
          <Card className="border-border shadow-sm bg-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base font-semibold">Quick Recipe to Cart</CardTitle>
                <Badge variant="outline" className="text-emerald-700 border-emerald-200 bg-emerald-50/60">
                  Live packs
                </Badge>
              </div>
              <CardDescription>
                Preview ingredients rounded to store pack sizes
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              {topRecipes.length > 0 && (
                <Tabs defaultValue={topRecipes[0].slug} className="w-full">
                  <TabsList className="grid w-full grid-cols-3 mb-3 bg-slate-100">
                    {topRecipes.map((r) => (
                      <TabsTrigger key={r.id} value={r.slug} className="text-xs truncate">
                        {r.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {topRecipes.map((r) => {
                    const matched = r.ingredients
                      .slice(0, 4)
                      .map((ing) =>
                        s.products.find((p) => p.ingredientKey === ing.ingredientKey),
                      )
                      .filter((p): p is Product => !!p);
                    return (
                      <TabsContent key={r.id} value={r.slug} className="mt-0 space-y-2">
                        {matched.map((p) => {
                          const v = p.variants[0];
                          if (!v) return null;
                          return (
                            <Link
                              key={p.id}
                              href={`/products/${p.slug}`}
                              className="flex items-center gap-3 p-2 rounded-lg border border-transparent hover:border-slate-200 hover:bg-slate-50 transition-colors"
                            >
                              <img
                                src={p.imagePath}
                                alt={p.name}
                                className="w-10 h-10 rounded-md object-cover bg-slate-100 shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-slate-900 truncate">
                                  {p.name}
                                </div>
                                <div className="text-xs text-slate-500">
                                  {v.packSize} {v.unit.toLowerCase()}
                                </div>
                              </div>
                              <div className="text-sm font-semibold tabular-nums text-slate-900">
                                {money(price(v))}
                              </div>
                            </Link>
                          );
                        })}
                        <Separator className="my-2" />
                        <Link
                          href={`/recipes/${r.slug}`}
                          className="flex items-center justify-between w-full px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-sm font-semibold transition-colors"
                        >
                          <span>Customize {r.name} &amp; add to cart</span>
                          <ArrowRight size={15} />
                        </Link>
                      </TabsContent>
                    );
                  })}
                </Tabs>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Shop by Aisle */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 m-0">
              Shop by aisle
            </h2>
            <p className="text-sm text-slate-500 mt-1 mb-0">
              Fresh produce, pantry staples, dairy, and daily essentials
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            View all <ArrowRight size={15} />
          </Link>
        </div>
        <div className="category-grid">
          {s.categories.map((c, i) => {
            const Icon = icons[i] ?? ShoppingBasket;
            return (
              <Link key={c.id} href={`/shop?category=${c.id}`}>
                <div className="category-icon">
                  <Icon size={24} strokeWidth={1.6} />
                </div>
                <span>{c.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Tabbed Product Shelf */}
      <section className="space-y-5">
        <Tabs defaultValue="staples" className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 m-0">
                Everyday favourites
              </h2>
              <p className="text-sm text-slate-500 mt-1 mb-0">
                Real pack sizes with transparent unit pricing
              </p>
            </div>
            <TabsList className="bg-slate-100 w-fit">
              <TabsTrigger value="staples">Essentials</TabsTrigger>
              <TabsTrigger value="produce">Produce</TabsTrigger>
              <TabsTrigger value="grains">Grains</TabsTrigger>
              <TabsTrigger value="snacks">Snacks</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="staples" className="mt-0">
            <div className="product-grid">
              {staples.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </TabsContent>
          <TabsContent value="produce" className="mt-0">
            <div className="product-grid">
              {produce.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </TabsContent>
          <TabsContent value="grains" className="mt-0">
            <div className="product-grid">
              {grains.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </TabsContent>
          <TabsContent value="snacks" className="mt-0">
            <div className="product-grid">
              {snacks.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* Smart Features */}
      <section className="grid gap-6 md:grid-cols-2">
        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardHeader>
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 grid place-items-center mb-2">
              <ChefHat size={20} />
            </div>
            <CardTitle className="text-xl">Recipe to Cart</CardTitle>
            <CardDescription className="text-slate-600">
              Scale servings, toggle off ingredients you already have in your pantry, and add the exact required packs in one click.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Link
              href="/recipes"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Explore recipes <ArrowRight size={15} />
            </Link>
          </CardFooter>
        </Card>

        <Card className="border-orange-200 bg-orange-50/50">
          <CardHeader>
            <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-700 grid place-items-center mb-2">
              <Wallet size={20} />
            </div>
            <CardTitle className="text-xl">Smart Budget &amp; Swaps</CardTitle>
            <CardDescription className="text-slate-600">
              Set a basket budget and compare lower-cost swaps after delivery thresholds and coupon rules are calculated.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-700 hover:text-orange-800"
            >
              Open smart budget <ArrowRight size={15} />
            </Link>
          </CardFooter>
        </Card>
      </section>
    </div>
  );
}
export function Shop() {
  const s = useStore(),
    query = useSearchParams(),
    router = useRouter();
  const q = query.get("q") ?? "",
    category = query.get("category") ?? "",
    sort = query.get("sort") ?? "name",
    max = query.get("max") ?? "",
    min = query.get("min") ?? "";
  const list = s.products
    .filter(
      (p) =>
        (!q || p.name.toLowerCase().includes(q.toLowerCase())) &&
        (!category || p.categoryId === category) &&
        p.variants.some(
          (v) =>
            (!max || price(v) <= Number(max) * 100) &&
            (!min || price(v) >= Number(min) * 100),
        ),
    )
    .sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : (Math.min(...a.variants.map(price)) -
            Math.min(...b.variants.map(price))) *
          (sort === "price-desc" ? -1 : 1),
    );
  const update = (key: string, value: string) => {
    const params = new URLSearchParams(query);
    if (value) params.set(key, value);
    else params.delete(key);
    router.replace(`/shop?${params}`);
  };
  return (
    <div id="content" className="container py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-emerald-700 m-0">
            FreshCart catalogue
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1 mb-0">
            Shop groceries
          </h1>
        </div>
        <Badge variant="secondary" className="tabular-nums px-3 py-1 text-xs">
          {list.length} products
        </Badge>
      </div>

      <Card className="border-border bg-white p-4 shadow-xs rounded-2xl">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end">
          <div className="space-y-1.5">
            <Label htmlFor="shop-search">Search</Label>
            <Input
              id="shop-search"
              value={q}
              onChange={(e) => update("q", e.target.value)}
              placeholder="Rice, milk, tomatoes…"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shop-category">Category</Label>
            <select
              id="shop-category"
              value={category}
              onChange={(e) => update("category", e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-600"
            >
              <option value="">All categories</option>
              {s.categories.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shop-max">Maximum price (₹)</Label>
            <Input
              id="shop-max"
              type="number"
              min="0"
              value={max}
              onChange={(e) => update("max", e.target.value)}
              placeholder="Any price"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shop-sort">Sort</Label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => update("sort", e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-600"
            >
              <option value="name">Name</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
        </div>
      </Card>

      {list.length ? (
        <div className="product-grid">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <Card className="border-border bg-white p-12 text-center shadow-xs">
          <h2 className="text-xl font-semibold text-slate-900">
            No groceries found
          </h2>
          <p className="text-sm text-slate-500 mt-1 mb-4">
            Try a different search or clear your filters.
          </p>
          <Link className="button" href="/shop">
            Clear filters
          </Link>
        </Card>
      )}
    </div>
  );
}
export function ProductDetail({ slug }: { slug: string }) {
  const s = useStore(),
    p = s.products.find((p) => p.slug === slug);
  const [packId, setPack] = useState(p?.variants[0]?.id ?? "");
  if (!p)
    return (
      <div className="container py-12">
        <h1>Product unavailable</h1>
        <Link href="/shop" className="text-emerald-700 font-semibold underline">
          Return to groceries
        </Link>
      </div>
    );
  const pack = p.variants.find((v) => v.id === packId) ?? p.variants[0];
  const catName = s.categories.find((c) => c.id === p.categoryId)?.name;
  return (
    <div id="content" className="container py-8 space-y-6">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        Groceries / {p.name}
      </Link>
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-6 overflow-hidden rounded-2xl border-border bg-slate-50 p-3 shadow-xs">
          <div className="aspect-4/3 overflow-hidden rounded-xl bg-white">
            <ProductImage product={p} />
          </div>
        </Card>
        <Card className="lg:col-span-6 border-border bg-white p-6 sm:p-8 shadow-xs space-y-5">
          {catName && (
            <Badge
              variant="secondary"
              className="bg-emerald-50 text-emerald-700 border-emerald-200 w-fit"
            >
              {catName}
            </Badge>
          )}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 m-0">
              {p.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 m-0 leading-relaxed">
              {p.description}
            </p>
          </div>
          {pack && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="space-y-1.5">
                <Label htmlFor="detail-pack">Pack size</Label>
                <select
                  id="detail-pack"
                  value={pack.id}
                  onChange={(e) => setPack(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm font-medium text-slate-900"
                >
                  {p.variants.map((v) => (
                    <option
                      key={v.id}
                      value={v.id}
                      disabled={!v.active || v.stock === 0}
                    >
                      {v.packSize} {v.unit.toLowerCase()}
                      {v.stock === 0 ? " — unavailable" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <strong className="text-2xl font-bold tabular-nums text-slate-900">
                    {money(price(pack))}
                  </strong>
                  {pack.salePaise !== null && (
                    <del className="ml-2 text-sm tabular-nums text-slate-400">
                      {money(pack.pricePaise)}
                    </del>
                  )}
                </div>
                <Button
                  disabled={s.busy || !pack.active || pack.stock === 0}
                  onClick={() => {
                    void s.add(pack.id).catch(() => {});
                  }}
                  className="h-10 px-6"
                >
                  <Plus size={16} /> Add to cart
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
