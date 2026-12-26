import "server-only";
import { z } from "zod";
import { db } from "./db";
import { AppError } from "./security";
const text = z.string().trim().min(1).max(500),
  id = z.string().min(1).max(100),
  positive = z.number().int().positive(),
  nonnegative = z.number().int().nonnegative();
export const adminSchemas = {
  categories: z
    .object({ name: text, slug: text, active: z.boolean() })
    .strict(),
  products: z
    .object({
      name: text,
      slug: text,
      description: z.string().max(3000),
      categoryId: id,
      ingredientKey: text,
      imagePath: z
        .string()
        .refine(
          (value) =>
            /^\/products\/[a-z0-9-]+\.svg$/.test(value) ||
            Boolean(
              process.env.CLOUDINARY_CLOUD_NAME &&
              value.startsWith(
                `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`,
              ),
            ),
          "Use local artwork or an uploaded Cloudinary image",
        ),
      featured: z.boolean(),
      active: z.boolean(),
    })
    .strict(),
  variants: z
    .object({
      productId: id,
      sku: text,
      unit: z.enum(["G", "ML", "PIECE"]),
      packSize: positive,
      pricePaise: nonnegative,
      salePaise: nonnegative.nullable(),
      stock: nonnegative,
      active: z.boolean(),
    })
    .strict()
    .refine(
      (v) => v.salePaise === null || v.salePaise <= v.pricePaise,
      "Sale price exceeds list price",
    ),
  coupons: z
    .object({
      code: text.transform((s) => s.toUpperCase()),
      percent: positive.max(100),
      minSubtotalPaise: nonnegative,
      startsAt: z.coerce.date(),
      endsAt: z.coerce.date(),
      active: z.boolean(),
    })
    .strict()
    .refine((v) => v.endsAt > v.startsAt, "End must follow start"),
  recipes: z
    .object({
      name: text,
      slug: text,
      baseServings: positive.max(8),
      instructions: text,
      ingredients: z
        .array(
          z
            .object({
              ingredientKey: text,
              unit: z.enum(["G", "ML", "PIECE"]),
              baseQuantity: positive,
            })
            .strict(),
        )
        .min(1)
        .max(30),
    })
    .strict(),
};
export async function adminResource(
  resource: string,
  method: string,
  recordId: string | undefined,
  input: unknown,
) {
  if (method === "GET") {
    switch (resource) {
      case "products":
        return db.product.findMany({ include: { variants: true } });
      case "variants":
        return db.variant.findMany();
      case "categories":
        return db.category.findMany();
      case "coupons":
        return db.coupon.findMany();
      case "recipes":
        return db.recipe.findMany({ include: { ingredients: true } });
      case "customers":
        return db.user.findMany({
          select: { id: true, name: true, email: true, createdAt: true },
          take: 100,
        });
      case "orders":
        return db.order.findMany({
          include: {
            lines: true,
            events: { orderBy: { createdAt: "asc" } },
            user: { select: { name: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 100,
        });
    }
  }
  if (method === "DELETE") {
    if (!recordId) throw new AppError(400, "Missing ID");
    switch (resource) {
      case "products":
        return db.product.update({
          where: { id: recordId },
          data: { active: false },
        });
      case "variants":
        return db.variant.update({
          where: { id: recordId },
          data: { active: false },
        });
      case "categories":
        return db.category.update({
          where: { id: recordId },
          data: { active: false },
        });
      case "coupons":
        return db.coupon.update({
          where: { id: recordId },
          data: { active: false },
        });
      case "recipes":
        return db.recipe.delete({ where: { id: recordId } });
    }
  }
  const where = { id: recordId };
  switch (resource) {
    case "products": {
      const data = adminSchemas.products.parse(input);
      return recordId
        ? db.product.update({ where, data })
        : db.product.create({ data });
    }
    case "variants": {
      const data = adminSchemas.variants.parse(input);
      return recordId
        ? db.variant.update({ where, data })
        : db.variant.create({ data });
    }
    case "categories": {
      const data = adminSchemas.categories.parse(input);
      return recordId
        ? db.category.update({ where, data })
        : db.category.create({ data });
    }
    case "coupons": {
      const data = adminSchemas.coupons.parse(input);
      return recordId
        ? db.coupon.update({ where, data })
        : db.coupon.create({ data });
    }
    case "recipes": {
      const { ingredients, ...data } = adminSchemas.recipes.parse(input);
      return recordId
        ? db.recipe.update({
            where,
            data: {
              ...data,
              ingredients: { deleteMany: {}, create: ingredients },
            },
          })
        : db.recipe.create({
            data: { ...data, ingredients: { create: ingredients } },
          });
    }
  }
  throw new AppError(404, "Resource not found");
}
export async function stats() {
  const now = new Date();
  const start = new Date(now);
  start.setUTCDate(start.getUTCDate() - 7);
  const orders = await db.order.findMany({
    where: {
      status: "DELIVERED",
      events: { some: { status: "DELIVERED", createdAt: { gte: start } } },
    },
    include: { events: { where: { status: "DELIVERED" } } },
  });
  const format = (d: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  const revenue = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - 6 + i);
    const date = format(d);
    return {
      date,
      revenue: orders
        .filter((o) => o.events.some((e) => format(e.createdAt) === date))
        .reduce((n, o) => n + o.totalPaise / 100, 0),
    };
  });
  return {
    orderCounts: await db.order.groupBy({ by: ["status"], _count: true }),
    lowStock: await db.variant.findMany({
      where: { stock: { lte: 5 }, active: true },
      include: { product: true },
    }),
    revenue,
  };
}
