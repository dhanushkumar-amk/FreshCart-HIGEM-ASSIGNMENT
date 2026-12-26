"use client";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import {
  ArrowRight,
  Plus,
  Minus,
  Heart,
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
  Search,
  X,
  Check,
  Sparkles,
} from "lucide-react";
import { useStore } from "./store-provider";
import { price, type Product } from "@/lib/domain";
import { money } from "@/lib/utils";
import { api } from "@/lib/api";

export function ProductImage({
  product,
  className = "",
}: {
  product: Product;
  className?: string;
}) {
  return (
    <img
      ref={(node) => {
        if (node?.complete && node.naturalWidth === 0)
          node.src = "/products/fallback.svg";
      }}
      src={product.imagePath}
      alt={product.name}
      width={320}
      height={240}
      loading="lazy"
      className={`h-full w-full object-cover ${className}`}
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
  const inCart = pack
    ? (s.lines.find((l) => l.variantId === pack.id)?.quantity ?? 0)
    : 0;
  if (!pack) return null;

  const outOfStock = !pack.active || pack.stock <= 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e8eaed] bg-white transition-all hover:border-[#d1d5db] hover:shadow-[0_6px_24px_rgba(17,24,39,0.06)]">
      {/* Full-bleed crisp photo */}
      <Link
        href={`/products/${p.slug}`}
        className="relative block aspect-4/3 overflow-hidden bg-[#f4f5f7]"
      >
        <ProductImage product={p} />
        {outOfStock && (
          <span className="absolute inset-x-0 bottom-0 bg-slate-900/75 py-1 text-center text-[11px] font-semibold text-white">
            Out of stock
          </span>
        )}
        {!outOfStock && pack.stock <= 5 && (
          <span className="absolute left-2.5 bottom-2.5 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
            Only {pack.stock} left
          </span>
        )}
      </Link>

      {/* Subtle floating wishlist icon */}
      <button
        type="button"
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
        className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-slate-500 shadow-sm transition-colors hover:text-rose-500"
      >
        <Heart size={15} />
      </button>

      {/* Clean card content */}
      <div className="flex flex-1 flex-col p-3 gap-2">
        <div className="space-y-0.5">
          {catName && (
            <span className="block text-[11px] font-medium text-slate-400">
              {catName}
            </span>
          )}
          <Link href={`/products/${p.slug}`}>
            <h3 className="m-0 text-[14px] font-semibold leading-snug text-slate-900 line-clamp-1 group-hover:text-[#0c831f] transition-colors">
              {p.name}
            </h3>
          </Link>
        </div>

        {/* Soft borderless pack selector */}
        <select
          aria-label={`${p.name} pack size`}
          value={packId}
          onChange={(e) => setPack(e.target.value)}
          className="h-8 w-full rounded-lg bg-[#f4f5f7] px-2.5 text-xs font-medium text-slate-700 border border-transparent focus:border-[#0c831f] focus:bg-white outline-none transition-colors"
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

        {/* Price + Blinkit/Instamart style ADD button / live stepper */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <div className="min-w-0 leading-tight">
            <strong className="block text-[14px] sm:text-[15px] font-bold tabular-nums text-slate-900">
              {money(price(pack))}
            </strong>
            {pack.salePaise !== null && (
              <del className="block text-[11px] tabular-nums text-slate-400">
                {money(pack.pricePaise)}
              </del>
            )}
          </div>

          {inCart > 0 && !outOfStock ? (
            <div className="inline-flex items-center h-8 rounded-lg bg-[#0c831f] text-white overflow-hidden shrink-0">
              <button
                type="button"
                disabled={s.busy}
                aria-label={`Decrease ${p.name}`}
                onClick={() => {
                  void s.change(pack.id, inCart - 1).catch(() => {});
                }}
                className="grid h-8 w-7 place-items-center hover:bg-[#0a6c19] transition-colors"
              >
                <Minus size={13} strokeWidth={2.5} />
              </button>
              <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                {inCart}
              </span>
              <button
                type="button"
                disabled={s.busy || inCart >= pack.stock}
                aria-label={`Add ${p.name} to cart`}
                onClick={() => {
                  void s.add(pack.id).catch(() => {});
                }}
                className="grid h-8 w-7 place-items-center hover:bg-[#0a6c19] transition-colors"
              >
                <Plus size={13} strokeWidth={2.5} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-label={`Add ${p.name} to cart`}
              disabled={s.busy || outOfStock}
              onClick={() => {
                void s.add(pack.id).catch(() => {});
              }}
              className="inline-flex items-center justify-center gap-1 h-8 px-2.5 sm:px-3.5 rounded-lg border border-[#0c831f] bg-[#f4fbf5] text-[#0c831f] text-xs font-bold tracking-wide hover:bg-[#0c831f] hover:text-white transition-colors disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 shrink-0"
            >
              <Plus size={13} strokeWidth={2.5} /> ADD
            </button>
          )}
        </div>
      </div>
    </article>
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
  const [activeTab, setActiveTab] = useState<
    "staples" | "produce" | "grains" | "snacks"
  >("staples");
  const topRecipes = s.recipes.slice(0, 3);
  const [recipeSlug, setRecipeSlug] = useState(topRecipes[0]?.slug ?? "");
  const activeRecipe =
    topRecipes.find((r) => r.slug === recipeSlug) ?? topRecipes[0];

  const tabs = {
    staples: {
      label: "Essentials",
      items: ["tomato", "everyday-rice", "milk", "onion", "eggs"]
        .map((slug) => s.products.find((p) => p.slug === slug))
        .filter((p): p is Product => !!p),
    },
    produce: {
      label: "Produce",
      items: s.products.filter((p) => p.categoryId === "produce").slice(0, 5),
    },
    grains: {
      label: "Grains",
      items: s.products.filter((p) => p.categoryId === "grains").slice(0, 5),
    },
    snacks: {
      label: "Snacks",
      items: s.products.filter((p) => p.categoryId === "snacks").slice(0, 5),
    },
  };

  return (
    <div id="content" className="container py-6 sm:py-8 space-y-10">
      {/* Clean modern grocery hero banner */}
      <section className="grid gap-8 lg:grid-cols-12 items-center rounded-3xl bg-gradient-to-br from-[#f0f9f1] via-[#f7fcf8] to-[#eef6f0] border border-[#dcefe0] p-6 sm:p-10">
        <div className="lg:col-span-7 space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0c831f] border border-[#c6e9ca]">
            <Sparkles size={13} /> Exact-pack grocery planning
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1] m-0">
            Good food, planned to the exact pack
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-lg leading-relaxed m-0">
            Turn any recipe into a ready-to-shop list, swap brands for real net
            savings, and keep your weekly grocery budget under control.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link className="button h-11 px-6" href="/shop">
              Shop groceries <ArrowRight size={16} />
            </Link>
            <Link className="button secondary h-11 px-5" href="/recipes">
              <ChefHat size={16} /> Browse recipes
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Check size={14} className="text-[#0c831f]" /> 100 real-photo
              essentials
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={14} className="text-[#0c831f]" /> Smart swap engine
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={14} className="text-[#0c831f]" /> Free delivery over
              ₹499
            </span>
          </div>
        </div>

        {/* Crisp interactive Recipe Quick-Shop card */}
        {activeRecipe && (
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#e2e8e3] bg-white p-5 shadow-[0_8px_30px_rgba(12,131,31,0.06)] space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 m-0">
                    Quick recipe to cart
                  </h2>
                  <p className="text-xs text-slate-500 m-0 mt-0.5">
                    Pick a meal to preview pack prices
                  </p>
                </div>
                <span className="rounded-full bg-[#f0f9f1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0c831f]">
                  {activeRecipe.ingredients.length} items
                </span>
              </div>

              <div className="flex gap-1.5 rounded-xl bg-[#f4f5f7] p-1">
                {topRecipes.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRecipeSlug(r.slug)}
                    className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold truncate transition-colors ${
                      r.slug === activeRecipe.slug
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {r.name}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                {activeRecipe.ingredients
                  .slice(0, 4)
                  .map((ing) =>
                    s.products.find(
                      (p) => p.ingredientKey === ing.ingredientKey,
                    ),
                  )
                  .filter((p): p is Product => !!p)
                  .map((p) => {
                    const v = p.variants[0];
                    if (!v) return null;
                    return (
                      <Link
                        key={p.id}
                        href={`/products/${p.slug}`}
                        className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-[#f4f5f7] transition-colors"
                      >
                        <img
                          src={p.imagePath}
                          alt={p.name}
                          className="h-10 w-10 rounded-lg object-cover bg-[#f4f5f7] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-[13px] font-semibold text-slate-900 truncate">
                            {p.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {v.packSize} {v.unit.toLowerCase()}
                          </div>
                        </div>
                        <span className="text-[13px] font-bold tabular-nums text-slate-900">
                          {money(price(v))}
                        </span>
                      </Link>
                    );
                  })}
              </div>

              <Link
                href={`/recipes/${activeRecipe.slug}`}
                className="flex items-center justify-between w-full rounded-xl bg-[#0c831f] hover:bg-[#0a6c19] px-4 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                <span>Open {activeRecipe.name} shopping list</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Shop by aisle */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 m-0">
            Shop by aisle
          </h2>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0c831f] hover:underline whitespace-nowrap shrink-0"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="category-strip">
          {s.categories.map((c, i) => {
            const Icon = icons[i] ?? ShoppingBasket;
            return (
              <Link
                key={c.id}
                href={`/shop?category=${c.id}`}
                className="group flex flex-col items-center gap-2 text-center"
              >
                <div className="grid h-14 w-14 sm:h-16 sm:w-16 place-items-center rounded-2xl bg-[#f4f5f7] text-slate-700 transition-colors group-hover:bg-[#f0f9f1] group-hover:text-[#0c831f]">
                  <Icon size={22} strokeWidth={1.7} />
                </div>
                <span className="text-[12px] font-medium text-slate-700 leading-tight group-hover:text-[#0c831f]">
                  {c.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Tabbed product shelves */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 m-0">
              Everyday favourites
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Tap ADD to build your basket right from the shelf
            </p>
          </div>
          <div className="flex gap-1 rounded-xl bg-[#f4f5f7] p-1 w-fit">
            {(Object.keys(tabs) as (keyof typeof tabs)[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === key
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {tabs[key].label}
              </button>
            ))}
          </div>
        </div>
        <div className="product-grid">
          {tabs[activeTab].items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Feature callouts */}
      <section className="grid gap-5 md:grid-cols-2">
        <Link
          href="/recipes"
          className="group rounded-2xl border border-[#e8eaed] bg-white p-6 hover:border-[#c6e9ca] hover:bg-[#fafdfb] transition-all flex items-start gap-4"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f0f9f1] text-[#0c831f]">
            <ChefHat size={22} />
          </span>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-slate-900 m-0 group-hover:text-[#0c831f]">
              Recipe to Cart
            </h3>
            <p className="text-sm text-slate-600 m-0 leading-relaxed">
              Scale servings, untick items already in your pantry, and add the
              exact rounded packs in one click.
            </p>
            <span className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#0c831f]">
              Explore 10 recipes <ArrowRight size={13} />
            </span>
          </div>
        </Link>

        <Link
          href="/cart"
          className="group rounded-2xl border border-[#e8eaed] bg-white p-6 hover:border-[#fde68a] hover:bg-[#fffdf7] transition-all flex items-start gap-4"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#fffbeb] text-[#b45309]">
            <Wallet size={22} />
          </span>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-slate-900 m-0 group-hover:text-[#b45309]">
              Smart Budget &amp; Swaps
            </h3>
            <p className="text-sm text-slate-600 m-0 leading-relaxed">
              Set a basket limit and compare lower-cost swaps after delivery
              thresholds and coupons are calculated.
            </p>
            <span className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#b45309]">
              Open smart budget <ArrowRight size={13} />
            </span>
          </div>
        </Link>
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
  const hasFilters = Boolean(q || category || max || min);

  return (
    <div id="content" className="container py-6 sm:py-8 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 m-0">
            {category
              ? (s.categories.find((c) => c.id === category)?.name ??
                "Shop groceries")
              : "Shop groceries"}
          </h1>
          <p className="text-sm text-slate-500 mt-1 m-0">
            {list.length} {list.length === 1 ? "product" : "products"} available
          </p>
        </div>
        {hasFilters && (
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 rounded-lg bg-[#f4f5f7] px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X size={13} /> Clear filters
          </Link>
        )}
      </div>

      {/* Category quick-filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => update("category", "")}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            !category
              ? "bg-[#0c831f] text-white"
              : "bg-[#f4f5f7] text-slate-600 hover:text-slate-900"
          }`}
        >
          All
        </button>
        {s.categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => update("category", c.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              category === c.id
                ? "bg-[#0c831f] text-white"
                : "bg-[#f4f5f7] text-slate-600 hover:text-slate-900"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Clean borderless soft-filled filter bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 items-end">
        <label className="space-y-1.5 block">
          <span className="text-xs font-medium text-slate-500">Search</span>
          <div className="flex items-center gap-2 h-10 px-3 rounded-xl bg-[#f4f5f7] border border-transparent focus-within:bg-white focus-within:border-[#0c831f] transition-colors">
            <Search size={15} className="text-slate-400 shrink-0" />
            <input
              value={q}
              onChange={(e) => update("q", e.target.value)}
              placeholder="Rice, milk, tomatoes…"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
            />
          </div>
        </label>
        <label className="space-y-1.5 block">
          <span className="text-xs font-medium text-slate-500">Category</span>
          <select
            value={category}
            onChange={(e) => update("category", e.target.value)}
            className="h-10 w-full rounded-xl bg-[#f4f5f7] px-3 text-sm font-medium text-slate-800 border border-transparent focus:bg-white focus:border-[#0c831f] outline-none transition-colors"
          >
            <option value="">All categories</option>
            {s.categories.map((c) => (
              <option value={c.id} key={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5 block">
          <span className="text-xs font-medium text-slate-500">
            Maximum price (₹)
          </span>
          <input
            type="number"
            min="0"
            value={max}
            onChange={(e) => update("max", e.target.value)}
            placeholder="Any price"
            className="h-10 w-full rounded-xl bg-[#f4f5f7] px-3 text-sm text-slate-900 placeholder:text-slate-400 border border-transparent focus:bg-white focus:border-[#0c831f] outline-none transition-colors"
          />
        </label>
        <label className="space-y-1.5 block">
          <span className="text-xs font-medium text-slate-500">Sort</span>
          <select
            value={sort}
            onChange={(e) => update("sort", e.target.value)}
            className="h-10 w-full rounded-xl bg-[#f4f5f7] px-3 text-sm font-medium text-slate-800 border border-transparent focus:bg-white focus:border-[#0c831f] outline-none transition-colors"
          >
            <option value="name">Name</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>

      {list.length ? (
        <div className="product-grid">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#e8eaed] bg-[#f9fafb] p-12 text-center space-y-3">
          <h2 className="text-lg font-bold text-slate-900 m-0">
            No groceries found
          </h2>
          <p className="text-sm text-slate-500 m-0">
            Try a different search or clear your filters.
          </p>
          <div className="pt-2">
            <Link className="button" href="/shop">
              Clear filters
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProductDetail({ slug }: { slug: string }) {
  const s = useStore(),
    { data: session } = useSession(),
    router = useRouter(),
    p = s.products.find((p) => p.slug === slug);
  const [packId, setPack] = useState(p?.variants[0]?.id ?? "");

  if (!p)
    return (
      <div className="container py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">
          Product unavailable
        </h1>
        <Link href="/shop" className="button">
          Return to groceries
        </Link>
      </div>
    );

  const pack = p.variants.find((v) => v.id === packId) ?? p.variants[0];
  const catName = s.categories.find((c) => c.id === p.categoryId)?.name;
  const inCart = pack
    ? (s.lines.find((l) => l.variantId === pack.id)?.quantity ?? 0)
    : 0;
  const related = s.products
    .filter((item) => item.categoryId === p.categoryId && item.id !== p.id)
    .slice(0, 5);

  return (
    <div id="content" className="container py-6 sm:py-8 space-y-10">
      <nav className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/shop" className="hover:text-slate-900">
          Groceries
        </Link>
        {catName && (
          <>
            <span>/</span>
            <Link
              href={`/shop?category=${p.categoryId}`}
              className="hover:text-slate-900"
            >
              {catName}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-slate-900">{p.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-6 overflow-hidden rounded-3xl bg-[#f4f5f7] border border-[#e8eaed] aspect-4/3">
          <ProductImage product={p} />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {catName && (
                <span className="rounded-full bg-[#f4f5f7] px-3 py-1 text-xs font-semibold text-slate-700">
                  {catName}
                </span>
              )}
              {pack && (
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    pack.stock > 0
                      ? "bg-[#f0f9f1] text-[#0c831f]"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  {pack.stock > 0 ? `${pack.stock} in stock` : "Out of stock"}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 m-0">
              {p.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 m-0 leading-relaxed">
              {p.description}
            </p>
          </div>

          {pack && (
            <div className="rounded-2xl border border-[#e8eaed] bg-white p-5 space-y-5">
              <div>
                <span className="text-xs font-medium text-slate-500 block mb-1">
                  Price for {pack.packSize} {pack.unit.toLowerCase()}
                </span>
                <div className="flex items-baseline gap-2.5">
                  <strong className="text-3xl font-bold tabular-nums text-slate-900">
                    {money(price(pack))}
                  </strong>
                  {pack.salePaise !== null && (
                    <del className="text-sm tabular-nums text-slate-400">
                      {money(pack.pricePaise)}
                    </del>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-600 block">
                  Select pack size
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {p.variants.map((v) => {
                    const selected = v.id === pack.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={!v.active || v.stock === 0}
                        onClick={() => setPack(v.id)}
                        className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                          selected
                            ? "border-[#0c831f] bg-[#f0f9f1] text-[#0c831f]"
                            : "border-[#e8eaed] bg-white text-slate-900 hover:border-slate-300"
                        } disabled:opacity-40`}
                      >
                        <span className="text-xs font-bold">
                          {v.packSize} {v.unit.toLowerCase()}
                        </span>
                        <span
                          className={`text-xs tabular-nums ${
                            selected ? "text-[#0c831f]/80" : "text-slate-500"
                          }`}
                        >
                          {v.stock === 0 ? "Unavailable" : money(price(v))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={s.busy || !pack.active || pack.stock === 0}
                  onClick={() => {
                    void s.add(pack.id).catch(() => {});
                  }}
                  className="button flex-1 h-11"
                >
                  <Plus size={16} />{" "}
                  {inCart > 0 ? `Add another (${inCart} in cart)` : "Add to cart"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!session) {
                      router.push("/login");
                      return;
                    }
                    void api(`wishlist/${p.id}`, "PUT", {})
                      .then(() => s.notify("Added to wishlist"))
                      .catch((e) => s.notify(e.message));
                  }}
                  className="button secondary h-11 px-5"
                >
                  <Heart size={16} /> Save
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-[#f4f5f7] p-3.5 text-slate-600">
              <strong className="block text-slate-900 mb-0.5">
                Exact packs
              </strong>
              Clear unit pricing
            </div>
            <div className="rounded-xl bg-[#f4f5f7] p-3.5 text-slate-600">
              <strong className="block text-slate-900 mb-0.5">
                Budget ready
              </strong>
              Live swap alerts
            </div>
            <div className="rounded-xl bg-[#f4f5f7] p-3.5 text-slate-600">
              <strong className="block text-slate-900 mb-0.5">
                Recipe linked
              </strong>
              Auto-scaled qty
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="space-y-4 pt-6 border-t border-[#e8eaed]">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-slate-900 m-0">
              More in {catName ?? "this aisle"}
            </h2>
            <Link
              href={`/shop?category=${p.categoryId}`}
              className="text-xs font-semibold text-[#0c831f] hover:underline"
            >
              View aisle →
            </Link>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
