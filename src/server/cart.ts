import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { AppError } from "./security";
import { totals, recipePreview, suggestions, type Line } from "@/lib/domain";
export const cartInclude = {
  lines: { include: { variant: { include: { product: true } } } },
  coupon: true,
} as const;
export async function readCart(userId: string) {
  const cart = await db.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
    include: cartInclude,
  });
  return {
    ...cart,
    ...totals(
      cart.lines,
      cart.lines.map((l) => l.variant),
      cart.coupon,
    ),
  };
}
export async function mutateCart(
  userId: string,
  version: number,
  action: {
    type: string;
    variantId?: string;
    quantity?: number;
    lines?: Line[];
    slug?: string;
    servings?: number;
    omittedIds?: string[];
    from?: string;
    to?: string;
    code?: string;
  },
) {
  return db.$transaction(
    async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId },
        include: cartInclude,
      });
      if (!cart || cart.version !== version)
        throw new AppError(409, "Cart changed. Reload and try again.");
      const claimed = await tx.cart.updateMany({
        where: { id: cart.id, version },
        data: { version: { increment: 1 } },
      });
      if (!claimed.count)
        throw new AppError(409, "Cart changed. Reload and try again.");
      const products = await tx.product.findMany({
        where: { active: true, category: { active: true } },
        include: { variants: true },
      });
      const packs = products.flatMap((p) => p.variants);
      let lines: Line[] = cart.lines.map((l) => ({
        variantId: l.variantId,
        quantity: l.quantity,
      }));
      const notices: string[] = [];
      const add = (incoming: Line[], cap = false) => {
        for (const l of incoming) {
          const p = packs.find((p) => p.id === l.variantId && p.active);
          if (!p) {
            if (cap) {
              notices.push("An unavailable item was removed.");
              continue;
            }
            throw new AppError(409, "Product no longer available");
          }
          const old = lines.find((x) => x.variantId === l.variantId);
          let quantity = (old?.quantity ?? 0) + l.quantity;
          if (cap && quantity > p.stock) {
            quantity = p.stock;
            notices.push(`${p.sku} was adjusted to available stock.`);
          }
          if (quantity > p.stock)
            throw new AppError(409, "Not enough stock. No items were added.");
          lines = lines.filter((x) => x.variantId !== l.variantId);
          if (quantity > 0) lines.push({ variantId: l.variantId, quantity });
        }
      };
      if (action.type === "line") {
        lines = lines.filter((l) => l.variantId !== action.variantId);
        if (action.quantity)
          add([{ variantId: action.variantId!, quantity: action.quantity }]);
      } else if (action.type === "merge") add(action.lines ?? [], true);
      else if (action.type === "recipe") {
        const recipe = await tx.recipe.findUnique({
          where: { slug: action.slug },
          include: { ingredients: true },
        });
        if (!recipe) throw new AppError(404, "Recipe not found");
        const preview = recipePreview(
          recipe,
          action.servings!,
          action.omittedIds ?? [],
          products,
          lines,
        );
        if (preview.some((p) => !p.choice))
          throw new AppError(
            409,
            "An ingredient is unavailable. Explicitly omit it before adding.",
          );
        add(
          preview.map((p) => ({
            variantId: p.choice!.pack.id,
            quantity: p.choice!.quantity,
          })),
        );
      } else if (action.type === "swap") {
        const s = suggestions(lines, products, cart.coupon).find(
          (s) => s.from === action.from && s.to === action.to,
        );
        if (!s) throw new AppError(409, "This swap no longer saves money");
        lines = lines.filter((l) => l.variantId !== s.from);
        add([{ variantId: s.to, quantity: s.quantity }]);
      } else if (action.type === "coupon") {
        let couponId: string | null = null;
        if (action.code) {
          const c = await tx.coupon.findUnique({
            where: { code: action.code.toUpperCase() },
          });
          if (!c || !totals(lines, packs, c).discountPaise)
            throw new AppError(
              400,
              "Coupon is inactive or minimum subtotal is not met",
            );
          couponId = c.id;
        }
        await tx.cart.update({ where: { id: cart.id }, data: { couponId } });
      }
      for (const l of lines) {
        const p = packs.find((p) => p.id === l.variantId && p.active);
        if (!p || p.stock < l.quantity)
          throw new AppError(409, "Cart contains unavailable stock");
      }
      await tx.cartLine.deleteMany({ where: { cartId: cart.id } });
      await tx.cartLine.createMany({
        data: lines.map((l) => ({ ...l, cartId: cart.id })),
      });
      const updated = await tx.cart.findUniqueOrThrow({
        where: { id: cart.id },
        include: cartInclude,
      });
      return {
        ...updated,
        ...totals(
          updated.lines,
          updated.lines.map((l) => l.variant),
          updated.coupon,
        ),
        notices,
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}
