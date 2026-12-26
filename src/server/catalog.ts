import "server-only";
import { db, configured } from "./db";
import * as fixtures from "@/lib/fixtures";
export async function catalog() {
  if (!configured)
    return {
      products: fixtures.products,
      categories: fixtures.categories,
      recipes: fixtures.recipes,
      demo: true,
    };
  return {
    products: await db.product.findMany({
      where: { active: true, category: { active: true } },
      include: { variants: true },
    }),
    categories: await db.category.findMany({ where: { active: true } }),
    recipes: await db.recipe.findMany({ include: { ingredients: true } }),
    demo: false,
  };
}
