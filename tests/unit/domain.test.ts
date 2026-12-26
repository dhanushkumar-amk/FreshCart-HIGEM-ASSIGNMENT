import { describe, it, expect } from "vitest";
import {
  products,
  recipes,
  demoCoupon,
  categories,
} from "../../src/lib/fixtures";
import {
  recipePreview,
  totals,
  suggestions,
  budgetState,
  type Pack,
} from "../../src/lib/domain";
const packs = products.flatMap((p) => p.variants);
describe("fixture catalogue", () => {
  it("has 100 distinct products, 10 categories and 10 recipes", () => {
    expect(products).toHaveLength(100);
    expect(new Set(products.map((p) => p.slug)).size).toBe(100);
    expect(categories).toHaveLength(10);
    expect(recipes).toHaveLength(10);
  });
});
describe("recipe conversion", () => {
  it("plans four portions of tomato rice without oil for ₹132 delivered", () => {
    const r = recipes[0],
      preview = recipePreview(
        r,
        4,
        [r.ingredients.find((i) => i.ingredientKey === "sunflower-oil")!.id],
        products,
      );
    expect(
      preview.map((p) => p.choice!.quantity * p.choice!.pack.packSize),
    ).toEqual([500, 500, 250, 50]);
    const lines = preview.map((p) => ({
      variantId: p.choice!.pack.id,
      quantity: p.choice!.quantity,
    }));
    expect(totals(lines, packs)).toMatchObject({
      subtotalPaise: 10200,
      totalPaise: 13200,
    });
  });
  it("chooses a 1 kg pack for 501 g", () => {
    const r = {
      ...recipes[0],
      baseServings: 1,
      ingredients: [
        {
          id: "rice",
          ingredientKey: "white-rice",
          unit: "G" as const,
          baseQuantity: 501,
        },
      ],
    };
    const p = recipePreview(r, 1, [], products)[0];
    expect(p.choice?.pack.packSize).toBe(1000);
    expect(p.choice?.quantity).toBe(1);
  });
  it("includes existing cart capacity", () => {
    const r = { ...recipes[0], ingredients: [recipes[0].ingredients[1]] };
    const p = recipePreview(r, 4, [], products, [
      { variantId: "tomato-base", quantity: 79 },
    ]);
    expect(p[0].choice).toBeNull();
  });
  it("never substitutes incompatible units", () => {
    const r = {
      ...recipes[0],
      ingredients: [{ ...recipes[0].ingredients[0], unit: "ML" as const }],
    };
    expect(recipePreview(r, 4, [], products)[0].choice).toBeNull();
  });
});
describe("pricing and budget", () => {
  const pack: Pack = {
    ...packs[0],
    id: "test",
    pricePaise: 55000,
    salePaise: null,
  };
  it("applies coupon before delivery threshold", () =>
    expect(
      totals([{ variantId: "test", quantity: 1 }], [pack], demoCoupon),
    ).toEqual({
      subtotalPaise: 55000,
      discountPaise: 5500,
      deliveryPaise: 3000,
      totalPaise: 52500,
    }));
  it("rounds percentage down to paise", () =>
    expect(
      totals(
        [{ variantId: "test", quantity: 1 }],
        [{ ...pack, pricePaise: 30009 }],
        demoCoupon,
      ).discountPaise,
    ).toBe(3000));
  it("charges nothing for empty cart", () =>
    expect(totals([], packs).totalPaise).toBe(0));
  it("uses sale before coupon", () =>
    expect(
      totals(
        [{ variantId: "test", quantity: 1 }],
        [{ ...pack, salePaise: 40000 }],
        demoCoupon,
      ).totalPaise,
    ).toBe(39000));
  it("rejects expired coupons", () =>
    expect(
      totals([{ variantId: "test", quantity: 1 }], [pack], {
        ...demoCoupon,
        endsAt: "2020-01-02",
      }).discountPaise,
    ).toBe(0));
  it("identifies 110% budget usage", () =>
    expect(budgetState(12000, 13200)).toMatchObject({
      percent: 110.00000000000001,
      remaining: -1200,
      over: true,
      warning: true,
    }));
  it("suppresses a swap when delivery erases the saving", () => {
    const a = {
        ...products[0],
        id: "a",
        variants: [{ ...pack, productId: "a", pricePaise: 50000 }],
      },
      b = {
        ...products[0],
        id: "b",
        variants: [{ ...pack, id: "cheap", productId: "b", pricePaise: 49000 }],
      };
    expect(suggestions([{ variantId: "test", quantity: 1 }], [a, b])).toEqual(
      [],
    );
  });
  it("suggests the ₹15 rice swap", () => {
    const s = suggestions(
      [{ variantId: "premium-rice-base", quantity: 1 }],
      products,
    );
    expect(s[0].saving).toBe(1500);
    expect(s[0].to).toBe("everyday-rice-base");
  });
});
