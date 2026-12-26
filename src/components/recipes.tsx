"use client";
import Link from "next/link";
import { useState } from "react";
import { ChefHat, ArrowRight, Minus, Plus, CheckCircle2 } from "lucide-react";
import { useStore } from "./store-provider";
import { recipePreview, price } from "@/lib/domain";
import { money } from "@/lib/utils";

const recipeThumbs = [
  "tomato",
  "lemon",
  "carrot",
  "everyday-rice",
  "toor-dal",
  "wheat-bread",
  "pasta",
  "paneer",
  "apple",
  "noodles",
];

export function Recipes() {
  const s = useStore();
  return (
    <div id="content" className="container py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0f9f1] px-2.5 py-0.5 text-xs font-semibold text-[#0c831f]">
            <ChefHat size={13} /> Recipe to cart
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2 m-0">
            What’s for dinner?
          </h1>
          <p className="text-sm text-slate-500 mt-1 m-0">
            Choose a meal and we’ll turn it into exact-pack groceries.
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {s.recipes.map((r, i) => (
          <Link
            key={r.id}
            href={`/recipes/${r.slug}`}
            className="group overflow-hidden rounded-2xl border border-[#e8eaed] bg-white transition-all hover:border-[#c6e9ca] hover:shadow-[0_6px_24px_rgba(17,24,39,0.06)] flex flex-col"
          >
            <div className="relative aspect-16/10 overflow-hidden bg-[#f4f5f7]">
              <img
                src={`/products/${recipeThumbs[i] ?? "tomato"}.jpg`}
                alt={`Ingredients for ${r.name}`}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-sm">
                Serves {r.baseServings}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-5 gap-2">
              <span className="text-xs font-medium text-slate-500">
                {r.ingredients.length} ingredients
              </span>
              <h2 className="text-lg font-bold text-slate-900 m-0 group-hover:text-[#0c831f] transition-colors">
                {r.name}
              </h2>
              <span className="mt-auto pt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0c831f]">
                Plan this meal <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function RecipeDetail({ slug }: { slug: string }) {
  const s = useStore(),
    recipe = s.recipes.find((r) => r.slug === slug);
  const [servings, setServings] = useState(4),
    [omitted, setOmitted] = useState<string[]>([]),
    [added, setAdded] = useState(false);

  if (!recipe)
    return (
      <div className="container py-16 text-center space-y-3">
        <h1 className="text-2xl font-bold">Recipe not found</h1>
        <Link href="/recipes" className="button">
          All recipes
        </Link>
      </div>
    );

  const preview = recipePreview(recipe, servings, omitted, s.products, s.lines);
  const subtotal = preview.reduce(
    (n, r) => n + (r.choice ? price(r.choice.pack) * r.choice.quantity : 0),
    0,
  );

  return (
    <div id="content" className="container py-6 sm:py-8 space-y-6">
      <Link
        href="/recipes"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
      >
        ← All recipes
      </Link>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 m-0">
          {recipe.name}
        </h1>
        <p className="text-sm text-slate-500 mt-1 m-0">
          Adjust servings and tick off pantry items you already have.
        </p>
      </div>

      <div className="two-column">
        <section className="space-y-5">
          <div className="rounded-2xl border border-[#e8eaed] bg-white p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#e8eaed]">
              <div>
                <h2 className="text-base font-bold text-slate-900 m-0">
                  How many are eating?
                </h2>
                <p className="text-xs text-slate-500 m-0 mt-0.5">
                  Quantities scale automatically from {recipe.baseServings}{" "}
                  servings
                </p>
              </div>
              <div className="inline-flex items-center h-10 rounded-xl bg-[#f4f5f7] border border-[#e8eaed] overflow-hidden">
                <button
                  type="button"
                  aria-label="Fewer servings"
                  disabled={servings <= 1}
                  onClick={() => {
                    setServings(servings - 1);
                    setAdded(false);
                  }}
                  className="grid h-10 w-10 place-items-center text-slate-700 hover:bg-white transition-colors"
                >
                  <Minus size={15} />
                </button>
                <strong className="min-w-8 text-center text-sm font-bold tabular-nums">
                  {servings}
                </strong>
                <button
                  type="button"
                  aria-label="More servings"
                  disabled={servings >= 8}
                  onClick={() => {
                    setServings(servings + 1);
                    setAdded(false);
                  }}
                  className="grid h-10 w-10 place-items-center text-slate-700 hover:bg-white transition-colors"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 m-0">
                  Already in your pantry?
                </h3>
                <p className="text-xs text-slate-500 m-0 mt-0.5">
                  Tick ingredients to leave them out of your shopping list.
                </p>
              </div>
              <div className="divide-y divide-[#e8eaed]">
                {recipe.ingredients.map((i) => {
                  const checked = omitted.includes(i.id);
                  return (
                    <label
                      key={i.id}
                      className="flex items-center gap-3 py-3 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          setOmitted(
                            e.target.checked
                              ? [...omitted, i.id]
                              : omitted.filter((id) => id !== i.id),
                          );
                          setAdded(false);
                        }}
                        className="h-4 w-4 rounded accent-[#0c831f]"
                      />
                      <span
                        className={`flex-1 text-sm font-medium capitalize ${
                          checked
                            ? "line-through text-slate-400"
                            : "text-slate-900"
                        }`}
                      >
                        {i.ingredientKey.replaceAll("-", " ")}
                      </span>
                      <span className="text-xs font-medium tabular-nums text-slate-500">
                        {Math.ceil(
                          (i.baseQuantity * servings) / recipe.baseServings,
                        )}{" "}
                        {i.unit.toLowerCase()}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#e8eaed] bg-[#f9fafb] p-5 sm:p-6 space-y-2">
            <h2 className="text-base font-bold text-slate-900 m-0">
              In the kitchen
            </h2>
            <p className="text-sm text-slate-600 m-0 leading-relaxed">
              {recipe.instructions}
            </p>
            <p className="text-xs text-slate-400 m-0 pt-1">
              Demonstration shopping list, not a tested cooking recipe.
            </p>
          </div>
        </section>

        <aside className="rounded-2xl border border-[#e8eaed] bg-white p-5 sm:p-6 space-y-4 lg:sticky lg:top-32">
          <div>
            <h2 className="text-base font-bold text-slate-900 m-0">
              Your shopping list
            </h2>
            <p className="text-xs text-slate-500 m-0 mt-0.5">
              Lowest-cost available packs rounded up for your servings.
            </p>
          </div>

          <div className="divide-y divide-[#e8eaed]">
            {preview.map((row) => (
              <div
                key={row.ingredient.id}
                className="py-3 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <strong className="block text-sm font-semibold text-slate-900 capitalize">
                    {row.ingredient.ingredientKey.replaceAll("-", " ")}
                  </strong>
                  <span className="block text-xs text-slate-500">
                    Need {row.required} {row.ingredient.unit.toLowerCase()}
                  </span>
                  {row.choice ? (
                    <span className="block text-xs text-[#0c831f] font-medium mt-0.5">
                      Buy {row.choice.quantity} × {row.choice.pack.packSize}{" "}
                      {row.choice.pack.unit.toLowerCase()}
                    </span>
                  ) : (
                    <span className="block text-xs text-amber-700 font-medium mt-0.5">
                      Unavailable at this quantity. Tick above to omit.
                    </span>
                  )}
                </div>
                {row.choice && (
                  <b className="text-sm font-bold tabular-nums text-slate-900 shrink-0">
                    {money(price(row.choice.pack) * row.choice.quantity)}
                  </b>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#e8eaed]">
            <strong className="text-sm font-semibold text-slate-700">
              Ingredient subtotal
            </strong>
            <strong className="text-lg font-bold tabular-nums text-slate-900">
              {money(subtotal)}
            </strong>
          </div>
          <p className="text-xs text-slate-500 m-0">
            Delivery and coupon calculated in your cart.
          </p>

          <button
            type="button"
            className="button full h-11"
            disabled={
              s.busy ||
              added ||
              !preview.length ||
              preview.some((r) => !r.choice)
            }
            onClick={() => {
              void s
                .addRecipe(recipe, servings, omitted)
                .then(() => setAdded(true))
                .catch(() => {});
            }}
          >
            {added ? (
              <>
                <CheckCircle2 size={16} /> Added to cart
              </>
            ) : (
              "Add selected ingredients"
            )}
          </button>

          {added && (
            <Link className="button secondary full h-10" href="/cart">
              Review your cart <ArrowRight size={15} />
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
