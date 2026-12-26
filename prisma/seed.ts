import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";
import { categories, products, recipes, demoCoupon } from "../src/lib/fixtures";
const db = new PrismaClient();
async function seed() {
  for (const c of categories)
    await db.category.upsert({
      where: { slug: c.slug },
      create: c,
      update: { name: c.name },
    });
  for (const { variants, ...p } of products) {
    await db.product.upsert({
      where: { slug: p.slug },
      create: p,
      update: { imagePath: p.imagePath },
    });
    for (const v of variants)
      await db.variant.upsert({ where: { sku: v.sku }, create: v, update: {} });
  }
  for (const { ingredients, ...r } of recipes) {
    await db.recipe.upsert({ where: { slug: r.slug }, create: r, update: {} });
    for (const i of ingredients)
      await db.ingredient.upsert({
        where: {
          recipeId_ingredientKey_unit: {
            recipeId: r.id,
            ingredientKey: i.ingredientKey,
            unit: i.unit,
          },
        },
        create: { ...i, recipeId: r.id },
        update: {},
      });
  }
  await db.coupon.upsert({
    where: { code: demoCoupon.code },
    create: {
      ...demoCoupon,
      startsAt: new Date(demoCoupon.startsAt),
      endsAt: new Date(demoCoupon.endsAt),
    },
    update: {},
  });
  if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    if (process.env.SEED_ADMIN_PASSWORD.length < 12)
      throw new Error("Bootstrap password must have at least 12 characters");
    await db.user.upsert({
      where: { email: process.env.SEED_ADMIN_EMAIL.toLowerCase().trim() },
      create: {
        email: process.env.SEED_ADMIN_EMAIL.toLowerCase().trim(),
        name: "Store administrator",
        role: "ADMIN",
        passwordHash: await hash(process.env.SEED_ADMIN_PASSWORD),
      },
      update: {},
    });
  }
  console.log({
    products: await db.product.count(),
    categories: await db.category.count(),
    recipes: await db.recipe.count(),
  });
}
seed().finally(() => db.$disconnect());
