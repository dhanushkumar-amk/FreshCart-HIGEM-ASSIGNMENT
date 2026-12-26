"use client";
import Link from "next/link";
import { useState } from "react";
import { ChefHat, ArrowRight, Minus, Plus } from "lucide-react";
import { useStore } from "./store-provider";
import { recipePreview, price } from "@/lib/domain";
import { money } from "@/lib/utils";
export function Recipes() {
  const s = useStore();
  return (
    <div id="content" className="container page">
      <div className="page-heading">
        <div>
          <p className="muted">Less planning. More cooking.</p>
          <h1>What’s for dinner?</h1>
          <p>Choose a meal. We’ll turn it into a shopping list.</p>
        </div>
        <ChefHat size={48} />
      </div>
      <div className="recipe-grid">
        {s.recipes.map((r, i) => (
          <Link className="recipe-card" key={r.id} href={`/recipes/${r.slug}`}>
            <div className="recipe-visual">
              <img
                src={`/products/${["tomato", "lemon", "carrot", "everyday-rice", "toor-dal", "wheat-bread", "pasta", "paneer", "apple", "noodles"][i] ?? "tomato"}.svg`}
                alt={`Ingredients for ${r.name}`}
              />
              <ChefHat size={38} />
            </div>
            <div>
              <span className="muted">
                {r.ingredients.length} ingredients / serves {r.baseServings}
              </span>
              <h2>{r.name}</h2>
              <span className="text-link">
                Plan this meal <ArrowRight size={18} />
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
      <div className="container page">
        <h1>Recipe not found</h1>
      </div>
    );
  const preview = recipePreview(recipe, servings, omitted, s.products, s.lines);
  const subtotal = preview.reduce(
    (n, r) => n + (r.choice ? price(r.choice.pack) * r.choice.quantity : 0),
    0,
  );
  return (
    <div id="content" className="container page">
      <Link href="/recipes">All recipes</Link>
      <div className="page-heading">
        <div>
          <h1>{recipe.name}</h1>
          <p>A meal for your table, a list for your basket.</p>
        </div>
        <ChefHat size={48} />
      </div>
      <div className="two-column">
        <section>
          <div className="panel">
            <div className="row">
              <h2>How many are eating?</h2>
              <div className="stepper">
                <button
                  aria-label="Fewer servings"
                  disabled={servings <= 1}
                  onClick={() => {
                    setServings(servings - 1);
                    setAdded(false);
                  }}
                >
                  <Minus size={16} />
                </button>
                <strong>{servings}</strong>
                <button
                  aria-label="More servings"
                  disabled={servings >= 8}
                  onClick={() => {
                    setServings(servings + 1);
                    setAdded(false);
                  }}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
            <h3>Already in your pantry?</h3>
            <p className="muted">
              Tick ingredients to leave them out of your shopping list.
            </p>
            {recipe.ingredients.map((i) => (
              <label className="check-row" key={i.id}>
                <input
                  type="checkbox"
                  checked={omitted.includes(i.id)}
                  onChange={(e) => {
                    setOmitted(
                      e.target.checked
                        ? [...omitted, i.id]
                        : omitted.filter((id) => id !== i.id),
                    );
                    setAdded(false);
                  }}
                />
                <span>{i.ingredientKey.replaceAll("-", " ")}</span>
                <span className="muted">
                  {Math.ceil((i.baseQuantity * servings) / recipe.baseServings)}{" "}
                  {i.unit.toLowerCase()}
                </span>
              </label>
            ))}
          </div>
          <div className="panel">
            <h2>In the kitchen</h2>
            <p>{recipe.instructions}</p>
            <p className="muted">
              This is a demonstration shopping list, not a tested cooking
              recipe.
            </p>
          </div>
        </section>
        <aside className="panel">
          <h2>Your shopping list</h2>
          <p className="muted">
            Lowest-cost available packs, rounded up to cover your recipe.
          </p>
          {preview.map((row) => (
            <div className="preview-line" key={row.ingredient.id}>
              <strong>
                {row.ingredient.ingredientKey.replaceAll("-", " ")}
              </strong>
              <span>
                Need {row.required} {row.ingredient.unit.toLowerCase()}
              </span>
              {row.choice ? (
                <>
                  <span>
                    Buy {row.choice.quantity} × {row.choice.pack.packSize}{" "}
                    {row.choice.pack.unit.toLowerCase()} (
                    {row.choice.quantity * row.choice.pack.packSize} total)
                  </span>
                  <b>{money(price(row.choice.pack) * row.choice.quantity)}</b>
                </>
              ) : (
                <span className="warning">
                  Unavailable at this quantity. Tick this ingredient above to
                  explicitly omit it.
                </span>
              )}
            </div>
          ))}
          <div className="total-row">
            <strong>Ingredient subtotal</strong>
            <strong>{money(subtotal)}</strong>
          </div>
          <p className="muted">Delivery and coupon calculated in your cart.</p>
          <button
            className="button full"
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
            {added ? "Added to cart" : "Add selected ingredients"}
          </button>
          {added && (
            <Link className="button secondary full" href="/cart">
              Review your cart
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
