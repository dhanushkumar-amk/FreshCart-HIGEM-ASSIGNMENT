import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { randomUUID } from "node:crypto";
import { db } from "../../src/server/db";
import { readCart, mutateCart } from "../../src/server/cart";
import {
  createOrder,
  simulate,
  cancelOrder,
  retryOrder,
  advanceOrder,
  orderDetail,
} from "../../src/server/orders";
import { currentUser } from "../../src/server/security";
beforeAll(() => {
  if (
    process.env.FRESHCART_ISOLATED_TEST !== "1" ||
    !process.env.DATABASE_URL?.includes("/freshcart_checks")
  )
    throw new Error(
      "Refusing integration tests outside the isolated checks database",
    );
});
afterAll(() => db.$disconnect());
async function shopper(variantId?: string) {
  const u = await db.user.create({
    data: {
      email: `${randomUUID()}@example.test`,
      name: "Integration shopper",
      passwordHash: "unusable-test-hash",
    },
  });
  const a = await db.address.create({
    data: {
      userId: u.id,
      recipient: "Fictional Resident",
      phone: "9000000000",
      street: "123 Test Street",
      city: "Chennai",
      state: "Tamil Nadu",
      pin: "600001",
    },
  });
  let cart = await readCart(u.id);
  if (variantId)
    cart = await mutateCart(u.id, cart.version, {
      type: "line",
      variantId,
      quantity: 1,
    });
  return { u, a, cart };
}
async function pack(stock = 10) {
  const id = randomUUID();
  const p = await db.product.create({
    data: {
      name: "Test product",
      slug: `test-${id}`,
      description: "Isolated test fixture",
      categoryId: "produce",
      ingredientKey: `test-${id}`,
      imagePath: "/products/fallback.svg",
      variants: {
        create: {
          sku: `TEST-${id}`,
          packSize: 100,
          unit: "G",
          pricePaise: 1000,
          stock,
        },
      },
    },
    include: { variants: true },
  });
  return { p, v: p.variants[0] };
}
async function draft(
  s: Awaited<ReturnType<typeof shopper>>,
  requestKey = randomUUID(),
) {
  return createOrder(s.u.id, {
    addressId: s.a.id,
    cartVersion: s.cart.version,
    requestKey,
    expectedTotalPaise: s.cart.totalPaise,
    budgetAcknowledged: true,
  });
}
describe("isolated PostgreSQL transaction acceptance", () => {
  it("returns one order for repeated request key", async () => {
    const { v } = await pack();
    const s = await shopper(v.id);
    const key = randomUUID();
    const a = await draft(s, key),
      b = await draft(s, key);
    expect(a.id).toBe(b.id);
    expect(await db.order.count({ where: { userId: s.u.id } })).toBe(1);
  });
  it("deducts stock once for concurrent and repeated success", async () => {
    const { v } = await pack(3);
    const s = await shopper(v.id),
      o = await draft(s),
      ref = o.attempts[0].simulationRef;
    const results = await Promise.allSettled([
      simulate(s.u.id, o.id, ref, "SUCCESS"),
      simulate(s.u.id, o.id, ref, "SUCCESS"),
    ]);
    expect(results.some((r) => r.status === "fulfilled")).toBe(true);
    await simulate(s.u.id, o.id, ref, "SUCCESS");
    expect(
      (await db.variant.findUniqueOrThrow({ where: { id: v.id } })).stock,
    ).toBe(2);
    expect((await readCart(s.u.id)).lines).toHaveLength(0);
    expect(
      await db.orderEvent.count({
        where: { orderId: o.id, status: "CONFIRMED" },
      }),
    ).toBe(1);
  });
  it("two buyers cannot purchase the last pack", async () => {
    const { v } = await pack(1);
    const a = await shopper(v.id),
      b = await shopper(v.id),
      oa = await draft(a),
      ob = await draft(b);
    const results = await Promise.allSettled([
      simulate(a.u.id, oa.id, oa.attempts[0].simulationRef, "SUCCESS"),
      simulate(b.u.id, ob.id, ob.attempts[0].simulationRef, "SUCCESS"),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(
      (await db.variant.findUniqueOrThrow({ where: { id: v.id } })).stock,
    ).toBe(0);
    expect(
      await db.order.count({
        where: { id: { in: [oa.id, ob.id] }, status: "CONFIRMED" },
      }),
    ).toBe(1);
  });
  it("restores cancelled stock and records reversal once", async () => {
    const { v } = await pack(4);
    const s = await shopper(v.id),
      o = await draft(s);
    await simulate(s.u.id, o.id, o.attempts[0].simulationRef, "SUCCESS");
    await cancelOrder(s.u.id, o.id);
    await cancelOrder(s.u.id, o.id);
    expect(
      (await db.variant.findUniqueOrThrow({ where: { id: v.id } })).stock,
    ).toBe(4);
    expect(
      await db.paymentAttempt.count({
        where: { orderId: o.id, outcome: "REVERSAL" },
      }),
    ).toBe(1);
    expect(
      await db.paymentAttempt.count({
        where: { orderId: o.id, outcome: "SUCCESS" },
      }),
    ).toBe(1);
  });
  it("preserves cart on failure and prevents reuse of old attempt", async () => {
    const { v } = await pack();
    const s = await shopper(v.id),
      o = await draft(s),
      ref = o.attempts[0].simulationRef;
    await simulate(s.u.id, o.id, ref, "FAILURE");
    expect((await readCart(s.u.id)).lines).toHaveLength(1);
    const retry = await retryOrder(s.u.id, o.id);
    expect(retry.attempts).toHaveLength(2);
    await expect(simulate(s.u.id, o.id, ref, "SUCCESS")).rejects.toMatchObject({
      status: 409,
    });
    await simulate(
      s.u.id,
      o.id,
      retry.attempts.at(-1)!.simulationRef,
      "SUCCESS",
    );
  });
  it("cancels stale quotes without deducting inventory", async () => {
    const { v } = await pack();
    const s = await shopper(v.id),
      o = await draft(s);
    await mutateCart(s.u.id, s.cart.version, {
      type: "line",
      variantId: v.id,
      quantity: 2,
    });
    await expect(
      simulate(s.u.id, o.id, o.attempts[0].simulationRef, "SUCCESS"),
    ).rejects.toMatchObject({ status: 409 });
    expect((await orderDetail(s.u.id, o.id)).status).toBe("CANCELLED");
    expect(
      (await db.variant.findUniqueOrThrow({ where: { id: v.id } })).stock,
    ).toBe(10);
  });
  it("denies cross-user order access and customer admin access", async () => {
    const { v } = await pack();
    const a = await shopper(v.id),
      b = await shopper(),
      o = await draft(a);
    await expect(orderDetail(b.u.id, o.id)).rejects.toMatchObject({
      status: 404,
    });
    await expect(currentUser(a.u.id, true)).rejects.toMatchObject({
      status: 403,
    });
    await expect(
      createOrder(b.u.id, {
        addressId: a.a.id,
        cartVersion: 0,
        requestKey: randomUUID(),
        expectedTotalPaise: 0,
        budgetAcknowledged: true,
      }),
    ).rejects.toMatchObject({ status: 404 });
  });
  it("retains purchased name and price after catalogue edits", async () => {
    const { p, v } = await pack();
    const s = await shopper(v.id),
      o = await draft(s);
    await simulate(s.u.id, o.id, o.attempts[0].simulationRef, "SUCCESS");
    await db.product.update({
      where: { id: p.id },
      data: { name: "Changed title" },
    });
    await db.variant.update({
      where: { id: v.id },
      data: { pricePaise: 9999 },
    });
    const receipt = await orderDetail(s.u.id, o.id);
    expect(receipt.lines[0].name).toBe("Test product");
    expect(receipt.lines[0].unitPricePaise).toBe(1000);
  });
  it("rejects duplicate guest merge versions", async () => {
    const { v } = await pack();
    const s = await shopper();
    await mutateCart(s.u.id, 0, {
      type: "merge",
      lines: [{ variantId: v.id, quantity: 2 }],
    });
    await expect(
      mutateCart(s.u.id, 0, {
        type: "merge",
        lines: [{ variantId: v.id, quantity: 2 }],
      }),
    ).rejects.toMatchObject({ status: 409 });
    expect((await readCart(s.u.id)).lines[0].quantity).toBe(2);
  });
  it("does not partially add recipes with missing stock", async () => {
    const s = await shopper();
    await expect(
      mutateCart(s.u.id, 0, {
        type: "recipe",
        slug: "tomato-rice",
        servings: 8,
        omittedIds: [],
      }),
    ).resolves.toBeDefined();
    const before = await readCart(s.u.id);
    const r = await db.recipe.create({
      data: {
        name: "Missing ingredient",
        slug: `missing-${randomUUID()}`,
        baseServings: 2,
        instructions: "Test",
        ingredients: {
          create: [
            { ingredientKey: "not-in-catalogue", unit: "G", baseQuantity: 10 },
            { ingredientKey: "tomato", unit: "G", baseQuantity: 100 },
          ],
        },
      },
    });
    await expect(
      mutateCart(s.u.id, before.version, {
        type: "recipe",
        slug: r.slug,
        servings: 2,
        omittedIds: [],
      }),
    ).rejects.toMatchObject({ status: 409 });
    const after = await readCart(s.u.id);
    expect(after.version).toBe(before.version);
    expect(after.lines.map((l) => [l.variantId, l.quantity])).toEqual(
      before.lines.map((l) => [l.variantId, l.quantity]),
    );
  });
  it("enforces legal progression and disallows cancellation after packing", async () => {
    const admin = await db.user.findFirstOrThrow({ where: { role: "ADMIN" } });
    const { v } = await pack();
    const s = await shopper(v.id),
      o = await draft(s);
    await simulate(s.u.id, o.id, o.attempts[0].simulationRef, "SUCCESS");
    await expect(
      advanceOrder(admin.id, o.id, "DELIVERED"),
    ).rejects.toMatchObject({ status: 409 });
    await advanceOrder(admin.id, o.id, "PACKED");
    await expect(cancelOrder(s.u.id, o.id)).rejects.toMatchObject({
      status: 409,
    });
    await advanceOrder(admin.id, o.id, "SHIPPED");
    expect((await advanceOrder(admin.id, o.id, "DELIVERED")).status).toBe(
      "DELIVERED",
    );
  });
  it("requires acknowledgement for over-budget checkout", async () => {
    const { v } = await pack();
    const s = await shopper(v.id);
    await db.user.update({ where: { id: s.u.id }, data: { budgetPaise: 100 } });
    await expect(
      createOrder(s.u.id, {
        addressId: s.a.id,
        cartVersion: s.cart.version,
        requestKey: randomUUID(),
        expectedTotalPaise: s.cart.totalPaise,
        budgetAcknowledged: false,
      }),
    ).rejects.toMatchObject({ status: 400 });
  });
  it("rejects any non-simulation payment mode", async () => {
    const s = await shopper();
    const original = process.env.PAYMENT_MODE;
    process.env.PAYMENT_MODE = "live";
    try {
      await expect(draft(s)).rejects.toMatchObject({ status: 503 });
    } finally {
      process.env.PAYMENT_MODE = original;
    }
  });
});
