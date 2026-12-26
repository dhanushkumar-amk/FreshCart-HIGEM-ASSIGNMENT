export type Unit = "G" | "ML" | "PIECE";
export type Pack = {
  id: string;
  sku: string;
  unit: Unit;
  packSize: number;
  pricePaise: number;
  salePaise: number | null;
  stock: number;
  active: boolean;
  productId: string;
};
export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  ingredientKey: string;
  imagePath: string;
  featured: boolean;
  active: boolean;
  variants: Pack[];
};
export type Line = { variantId: string; quantity: number };
export type Coupon = {
  code: string;
  percent: number;
  minSubtotalPaise: number;
  active: boolean;
  startsAt: Date | string;
  endsAt: Date | string;
};
export type Ingredient = {
  id: string;
  ingredientKey: string;
  unit: Unit;
  baseQuantity: number;
};
export type Recipe = {
  id: string;
  slug: string;
  name: string;
  baseServings: number;
  instructions: string;
  ingredients: Ingredient[];
};
export const price = (pack: Pack) => pack.salePaise ?? pack.pricePaise;
export function totals(
  lines: Line[],
  packs: Pack[],
  coupon?: Coupon | null,
  now = new Date(),
) {
  const subtotalPaise = lines.reduce((sum, line) => {
    const p = packs.find((p) => p.id === line.variantId);
    return sum + (p ? price(p) * line.quantity : 0);
  }, 0);
  const eligible =
    coupon?.active &&
    new Date(coupon.startsAt) <= now &&
    new Date(coupon.endsAt) >= now &&
    subtotalPaise >= coupon.minSubtotalPaise;
  const discountPaise = eligible
    ? Math.floor((subtotalPaise * coupon.percent) / 100)
    : 0;
  const deliveryPaise =
    subtotalPaise === 0 || subtotalPaise - discountPaise >= 49900 ? 0 : 3000;
  return {
    subtotalPaise,
    discountPaise,
    deliveryPaise,
    totalPaise: subtotalPaise - discountPaise + deliveryPaise,
  };
}
export function recipePreview(
  recipe: Recipe,
  servings: number,
  omittedIds: string[],
  products: Product[],
  lines: Line[] = [],
) {
  return recipe.ingredients
    .filter((i) => !omittedIds.includes(i.id))
    .map((i) => {
      const required = Math.ceil(
        (i.baseQuantity * servings) / recipe.baseServings,
      );
      const options = products
        .filter((p) => p.active && p.ingredientKey === i.ingredientKey)
        .flatMap((p) => p.variants)
        .filter((p) => p.active && p.unit === i.unit)
        .map((pack) => ({
          pack,
          quantity: Math.ceil(required / pack.packSize),
        }))
        .filter(
          (o) =>
            o.quantity +
              (lines.find((l) => l.variantId === o.pack.id)?.quantity ?? 0) <=
            o.pack.stock,
        )
        .sort(
          (a, b) =>
            price(a.pack) * a.quantity - price(b.pack) * b.quantity ||
            a.pack.packSize * a.quantity - b.pack.packSize * b.quantity ||
            a.pack.sku.localeCompare(b.pack.sku),
        );
      return { ingredient: i, required, choice: options[0] ?? null };
    });
}
export function suggestions(
  lines: Line[],
  products: Product[],
  coupon?: Coupon | null,
) {
  const packs = products.flatMap((p) => p.variants),
    before = totals(lines, packs, coupon).totalPaise;
  return lines
    .flatMap((line) => {
      const p = products.find((p) =>
        p.variants.some((v) => v.id === line.variantId),
      );
      const current = packs.find((v) => v.id === line.variantId);
      if (!p || !current) return [];
      return products
        .filter((p2) => p2.active && p2.ingredientKey === p.ingredientKey)
        .flatMap((p) => p.variants)
        .filter(
          (v) => v.active && v.id !== current.id && v.unit === current.unit,
        )
        .flatMap((v) => {
          const quantity = Math.ceil(
              (current.packSize * line.quantity) / v.packSize,
            ),
            existing = lines.find((l) => l.variantId === v.id)?.quantity ?? 0;
          if (quantity + existing > v.stock) return [];
          const replaced = lines
            .filter((l) => l.variantId !== current.id && l.variantId !== v.id)
            .concat({ variantId: v.id, quantity: quantity + existing });
          const after = totals(replaced, packs, coupon).totalPaise;
          return after < before
            ? [
                {
                  from: current.id,
                  to: v.id,
                  quantity,
                  before,
                  after,
                  saving: before - after,
                },
              ]
            : [];
        });
    })
    .sort((a, b) => b.saving - a.saving);
}
export function budgetState(budget: number, total: number) {
  return {
    percent: budget > 0 ? (total / budget) * 100 : 0,
    remaining: budget - total,
    over: budget > 0 && total > budget,
    warning: budget > 0 && total >= budget * 0.8,
  };
}
