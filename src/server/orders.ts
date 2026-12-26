import "server-only";
import { randomUUID } from "node:crypto";
import { Prisma, type Status } from "@prisma/client";
import { db } from "./db";
import { AppError, simulationOnly, currentUser } from "./security";
import { totals, price } from "@/lib/domain";
import { cartInclude } from "./cart";
export const orderInclude = {
  lines: true,
  attempts: { orderBy: { createdAt: "asc" as const } },
  events: { orderBy: { createdAt: "asc" as const } },
};
const attempt = () => ({ simulationRef: `SIM-${randomUUID()}` });
export async function orderDetail(userId: string, id: string) {
  await db.$transaction(async (tx) => {
    const change = await tx.order.updateMany({
      where: {
        id,
        userId,
        status: "PENDING_PAYMENT",
        expiresAt: { lt: new Date() },
      },
      data: { status: "CANCELLED" },
    });
    if (change.count) {
      await tx.paymentAttempt.updateMany({
        where: { orderId: id, outcome: "PENDING" },
        data: { outcome: "CANCEL", resolvedAt: new Date() },
      });
      await tx.orderEvent.create({
        data: { orderId: id, status: "CANCELLED", actorId: userId },
      });
    }
  });
  const o = await db.order.findFirst({
    where: { id, userId },
    include: orderInclude,
  });
  if (!o) throw new AppError(404, "Order not found");
  return o;
}
export async function createOrder(
  userId: string,
  input: {
    addressId: string;
    cartVersion: number;
    requestKey: string;
    expectedTotalPaise: number;
    budgetAcknowledged: boolean;
  },
) {
  simulationOnly();
  return db.$transaction(
    async (tx) => {
      const previous = await tx.order.findUnique({
        where: { userId_requestKey: { userId, requestKey: input.requestKey } },
        include: orderInclude,
      });
      if (previous) return previous;
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } }),
        address = await tx.address.findFirst({
          where: { id: input.addressId, userId },
        }),
        cart = await tx.cart.findUnique({
          where: { userId },
          include: cartInclude,
        });
      if (!address) throw new AppError(404, "Address not found");
      if (!cart || cart.version !== input.cartVersion || !cart.lines.length)
        throw new AppError(409, "Cart is empty or changed");
      const quote = totals(
        cart.lines,
        cart.lines.map((l) => l.variant),
        cart.coupon,
      );
      if (quote.totalPaise !== input.expectedTotalPaise)
        throw new AppError(409, "Prices changed. Review your cart.");
      if (
        user.budgetPaise &&
        quote.totalPaise > user.budgetPaise &&
        !input.budgetAcknowledged
      )
        throw new AppError(400, "Please acknowledge your budget excess");
      if (
        cart.lines.some(
          (l) =>
            !l.variant.active ||
            !l.variant.product.active ||
            l.quantity > l.variant.stock,
        )
      )
        throw new AppError(409, "A pack is unavailable");
      const { recipient, phone, street, city, state, pin } = address;
      return tx.order.create({
        data: {
          userId,
          requestKey: input.requestKey,
          cartVersion: cart.version,
          addressSnapshot: { recipient, phone, street, city, state, pin },
          ...quote,
          couponCode: cart.coupon?.code,
          expiresAt: new Date(Date.now() + 900000),
          lines: {
            create: cart.lines.map((l) => ({
              variantId: l.variantId,
              sku: l.variant.sku,
              name: l.variant.product.name,
              packSize: l.variant.packSize,
              unit: l.variant.unit,
              quantity: l.quantity,
              unitPricePaise: price(l.variant),
            })),
          },
          attempts: { create: attempt() },
          events: { create: { status: "PENDING_PAYMENT", actorId: userId } },
        },
        include: orderInclude,
      });
    },
    { isolationLevel: "Serializable" },
  );
}
export async function simulate(
  userId: string,
  id: string,
  ref: string,
  outcome: "SUCCESS" | "FAILURE" | "CANCEL",
) {
  simulationOnly();
  const result = await db.$transaction(
    async (tx) => {
      const o = await tx.order.findFirst({
        where: { id, userId },
        include: orderInclude,
      });
      if (!o) throw new AppError(404, "Order not found");
      const a = o.attempts.at(-1);
      if (!a || a.simulationRef !== ref)
        throw new AppError(409, "This attempt is no longer current");
      if (a.outcome === outcome) return { order: o };
      if (a.outcome !== "PENDING" || o.status !== "PENDING_PAYMENT")
        throw new AppError(409, "Attempt already resolved");
      const cart = await tx.cart.findUnique({
        where: { userId },
        include: cartInclude,
      });
      const stock = await tx.variant.findMany({
        where: { id: { in: o.lines.map((l) => l.variantId) } },
        include: { product: { include: { category: true } } },
      });
      if (
        o.expiresAt < new Date() ||
        (outcome === "SUCCESS" &&
          (!cart ||
            cart.version !== o.cartVersion ||
            o.lines.some((l) => {
              const v = stock.find((v) => v.id === l.variantId);
              return (
                !v ||
                !v.active ||
                !v.product.active ||
                !v.product.category.active ||
                v.stock < l.quantity
              );
            })))
      ) {
        await tx.order.update({
          where: { id },
          data: {
            status: "CANCELLED",
            attempts: {
              update: {
                where: { id: a.id },
                data: { outcome: "CANCEL", resolvedAt: new Date() },
              },
            },
            events: { create: { status: "CANCELLED", actorId: userId } },
          },
        });
        return {
          error:
            "Quote expired, cart changed or stock unavailable. Return to your cart for a new quote.",
        };
      }
      const claim = await tx.paymentAttempt.updateMany({
        where: { id: a.id, outcome: "PENDING" },
        data: { outcome, resolvedAt: new Date() },
      });
      if (!claim.count) throw new AppError(409, "Attempt changed");
      if (outcome === "SUCCESS") {
        for (const l of o.lines) {
          const changed = await tx.variant.updateMany({
            where: {
              id: l.variantId,
              active: true,
              stock: { gte: l.quantity },
            },
            data: { stock: { decrement: l.quantity } },
          });
          if (!changed.count)
            throw new AppError(409, "Stock changed. Please retry.");
        }
        const changed = await tx.cart.updateMany({
          where: { id: cart!.id, version: o.cartVersion },
          data: { version: { increment: 1 }, couponId: null },
        });
        if (!changed.count) throw new AppError(409, "Cart changed");
        await tx.cartLine.deleteMany({ where: { cartId: cart!.id } });
      }
      const status =
        outcome === "SUCCESS"
          ? "CONFIRMED"
          : outcome === "CANCEL"
            ? "CANCELLED"
            : "PENDING_PAYMENT";
      return {
        order: await tx.order.update({
          where: { id },
          data: { status, events: { create: { status, actorId: userId } } },
          include: orderInclude,
        }),
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
  if (result.error) throw new AppError(409, result.error);
  return result.order;
}
export async function retryOrder(userId: string, id: string) {
  simulationOnly();
  return db.$transaction(
    async (tx) => {
      const o = await tx.order.findFirst({
        where: { id, userId },
        include: orderInclude,
      });
      const cart = await tx.cart.findUnique({ where: { userId } });
      if (!o) throw new AppError(404, "Order not found");
      if (
        o.status !== "PENDING_PAYMENT" ||
        o.expiresAt < new Date() ||
        cart?.version !== o.cartVersion
      )
        throw new AppError(409, "Return to cart for a new quote");
      if (o.attempts.at(-1)?.outcome === "PENDING") return o;
      await tx.paymentAttempt.create({ data: { orderId: id, ...attempt() } });
      return tx.order.findUniqueOrThrow({
        where: { id },
        include: orderInclude,
      });
    },
    { isolationLevel: "Serializable" },
  );
}
export async function cancelOrder(userId: string, id: string) {
  return db.$transaction(
    async (tx) => {
      const o = await tx.order.findFirst({
        where: { id, userId },
        include: orderInclude,
      });
      if (!o) throw new AppError(404, "Order not found");
      if (o.status === "CANCELLED") return o;
      if (!["PENDING_PAYMENT", "CONFIRMED"].includes(o.status))
        throw new AppError(409, "Packed orders cannot be cancelled");
      const claim = await tx.order.updateMany({
        where: { id, status: o.status },
        data: { status: "CANCELLED" },
      });
      if (!claim.count) throw new AppError(409, "Order changed");
      if (o.status === "CONFIRMED") {
        for (const l of o.lines)
          await tx.variant.update({
            where: { id: l.variantId },
            data: { stock: { increment: l.quantity } },
          });
        await tx.paymentAttempt.create({
          data: {
            orderId: id,
            ...attempt(),
            outcome: "REVERSAL",
            resolvedAt: new Date(),
          },
        });
      } else
        await tx.paymentAttempt.updateMany({
          where: { orderId: id, outcome: "PENDING" },
          data: { outcome: "CANCEL", resolvedAt: new Date() },
        });
      await tx.orderEvent.create({
        data: { orderId: id, status: "CANCELLED", actorId: userId },
      });
      return tx.order.findUniqueOrThrow({
        where: { id },
        include: orderInclude,
      });
    },
    { isolationLevel: "Serializable" },
  );
}
export async function advanceOrder(
  actorId: string,
  id: string,
  status: Status,
) {
  await currentUser(actorId, true);
  const previous: Partial<Record<Status, Status>> = {
    PACKED: "CONFIRMED",
    SHIPPED: "PACKED",
    DELIVERED: "SHIPPED",
  };
  if (!previous[status]) throw new AppError(400, "Invalid transition");
  return db.$transaction(async (tx) => {
    const change = await tx.order.updateMany({
      where: { id, status: previous[status] },
      data: { status },
    });
    if (!change.count)
      throw new AppError(409, "Order changed or transition is invalid");
    await tx.orderEvent.create({ data: { orderId: id, actorId, status } });
    return tx.order.findUniqueOrThrow({ where: { id }, include: orderInclude });
  });
}
