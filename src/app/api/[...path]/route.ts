import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hash } from "@node-rs/argon2";
import { randomBytes, createHash } from "node:crypto";
import nodemailer from "nodemailer";
import { auth } from "@/server/auth";
import { db, configured } from "@/server/db";
import { catalog } from "@/server/catalog";
import { AppError, currentUser, throttle } from "@/server/security";
import { readCart, mutateCart } from "@/server/cart";
import { recipePreview, suggestions } from "@/lib/domain";
import {
  createOrder,
  orderDetail,
  simulate,
  retryOrder,
  cancelOrder,
  advanceOrder,
  orderInclude,
} from "@/server/orders";
import { uploadImage } from "@/server/images";
import { adminResource, stats } from "@/server/admin";
const id = z.string().min(1).max(150),
  quantity = z.number().int().min(0).max(999),
  version = z.number().int().nonnegative();
const addressSchema = z
  .object({
    recipient: z.string().trim().min(2).max(100),
    phone: z.string().regex(/^[6-9]\d{9}$/),
    street: z.string().trim().min(5).max(300),
    city: z.string().trim().min(2).max(80),
    state: z.string().trim().min(2).max(80),
    pin: z.string().regex(/^[1-9]\d{5}$/),
  })
  .strict();
const credentials = z
  .object({
    email: z
      .email()
      .max(200)
      .transform((v) => v.toLowerCase().trim()),
    password: z.string().min(12).max(128),
    name: z.string().trim().min(2).max(100),
  })
  .strict();
type Context = { params: Promise<{ path: string[] }> };
async function handle(req: NextRequest, context: Context) {
  try {
    const rawParams = await context.params;
    const path = z
      .array(z.string().min(1).max(150))
      .min(1)
      .max(4)
      .parse(rawParams.path);
    const [root, sub, action] = path;
    const method = req.method;
    const mutation = method !== "GET";
    if (mutation) {
      const origin = req.headers.get("origin");
      if (!origin || origin !== new URL(process.env.AUTH_URL || req.url).origin)
        throw new AppError(403, "Invalid request origin");
      if (
        !(root === "admin" && sub === "images") &&
        Number(req.headers.get("content-length") ?? 0) > 30000
      )
        throw new AppError(400, "Request too large");
    }
    if (root === "admin" && sub === "images" && method === "POST") {
      const session = await auth();
      await currentUser(session?.user?.id, true);
      return NextResponse.json(
        { data: await uploadImage(req) },
        { status: 201 },
      );
    }
    const body =
      mutation && method !== "DELETE"
        ? await req.json().catch(() => {
            throw new AppError(400, "Invalid JSON");
          })
        : {};
    let data: unknown;
    let status = 200;
    if (root === "products" || root === "categories" || root === "recipes") {
      if (
        method !== "GET" &&
        !(root === "recipes" && action === "preview" && method === "POST")
      )
        throw new AppError(405, "Method not allowed");
      const all = await catalog();
      if (root === "categories") data = all.categories;
      if (root === "products") {
        let list = all.products;
        const q = z
          .object({
            q: z.string().max(100).optional(),
            category: z.string().max(100).optional(),
            min: z.coerce.number().min(0).optional(),
            max: z.coerce.number().min(0).optional(),
            sort: z.enum(["price-asc", "price-desc", "name"]).optional(),
            page: z.coerce.number().int().positive().default(1),
            limit: z.coerce.number().int().min(1).max(48).default(24),
          })
          .parse(Object.fromEntries(req.nextUrl.searchParams));
        list = list.filter(
          (p) =>
            (!q.q || p.name.toLowerCase().includes(q.q.toLowerCase())) &&
            (!q.category || p.categoryId === q.category) &&
            p.variants.some(
              (v) =>
                (q.min === undefined ||
                  (v.salePaise ?? v.pricePaise) >= q.min * 100) &&
                (q.max === undefined ||
                  (v.salePaise ?? v.pricePaise) <= q.max * 100),
            ),
        );
        if (q.sort?.startsWith("price"))
          list.sort(
            (a, b) =>
              (Math.min(...a.variants.map((v) => v.salePaise ?? v.pricePaise)) -
                Math.min(
                  ...b.variants.map((v) => v.salePaise ?? v.pricePaise),
                )) *
              (q.sort === "price-desc" ? -1 : 1),
          );
        data = sub
          ? list.find((p) => p.slug === sub)
          : {
              items: list.slice((q.page - 1) * q.limit, q.page * q.limit),
              total: list.length,
            };
      }
      if (root === "recipes") {
        const r = all.recipes.find((r) => r.slug === sub);
        if (action === "preview" && method === "POST") {
          if (!r) throw new AppError(404, "Recipe not found");
          const input = z
            .object({
              servings: z.number().int().min(1).max(8),
              omittedIds: z.array(id).max(30),
              lines: z
                .array(z.object({ variantId: id, quantity }))
                .max(100)
                .optional(),
            })
            .strict()
            .parse(body);
          data = recipePreview(
            r,
            input.servings,
            input.omittedIds,
            all.products,
            input.lines,
          );
        } else data = sub ? r : all.recipes;
      }
      if (!data) throw new AppError(404, "Not found");
      return NextResponse.json({ data });
    }
    if (!configured)
      throw new AppError(
        503,
        "Database setup is required. Add DATABASE_URL and DIRECT_URL, then migrate and seed.",
      );
    if (
      ["register", "forgot-password", "reset-password"].includes(root) &&
      method === "POST"
    ) {
      throttle(`${root}:${req.headers.get("x-forwarded-for") ?? "local"}`);
      if (root === "register") {
        const input = credentials.parse(body);
        throttle(`register:${input.email}`);
        if (await db.user.findUnique({ where: { email: input.email } }))
          throw new AppError(400, "Unable to register this email");
        const user = await db.user.create({
          data: {
            email: input.email,
            name: input.name,
            passwordHash: await hash(input.password),
          },
        });
        data = { id: user.id };
        status = 201;
      }
      if (root === "forgot-password") {
        const { email } = z
          .object({ email: z.email().transform((s) => s.toLowerCase().trim()) })
          .strict()
          .parse(body);
        throttle(`reset:${email}`);
        const u = await db.user.findUnique({ where: { email } });
        if (u) {
          const token = randomBytes(32).toString("hex");
          await db.resetToken.create({
            data: {
              userId: u.id,
              tokenHash: createHash("sha256").update(token).digest("hex"),
              expiresAt: new Date(Date.now() + 900000),
            },
          });
          const url = `${process.env.AUTH_URL}/reset-password?token=${token}`;
          if (process.env.SMTP_HOST) {
            await nodemailer
              .createTransport({
                host: process.env.SMTP_HOST,
                port: Number(process.env.SMTP_PORT ?? 587),
                secure: process.env.SMTP_PORT === "465",
                auth: {
                  user: process.env.SMTP_USER,
                  pass: process.env.SMTP_PASSWORD,
                },
              })
              .sendMail({
                from: process.env.EMAIL_FROM,
                to: email,
                subject: "Reset your FreshCart password",
                text: `Reset within 15 minutes: ${url}`,
              });
          } else if (
            process.env.NODE_ENV === "development" &&
            !process.env.VERCEL
          )
            console.info("Local password reset preview:", url);
        }
        data = {
          message: "If that account exists, reset instructions have been sent.",
        };
      }
      if (root === "reset-password") {
        const input = z
          .object({
            token: z.string().regex(/^[a-f0-9]{64}$/),
            password: z.string().min(12).max(128),
          })
          .strict()
          .parse(body);
        await db.$transaction(async (tx) => {
          const t = await tx.resetToken.findUnique({
            where: {
              tokenHash: createHash("sha256").update(input.token).digest("hex"),
            },
          });
          if (!t || t.usedAt || t.expiresAt < new Date())
            throw new AppError(400, "Reset link is invalid or expired");
          const changed = await tx.resetToken.updateMany({
            where: { id: t.id, usedAt: null },
            data: { usedAt: new Date() },
          });
          if (!changed.count) throw new AppError(409, "Token already used");
          await tx.user.update({
            where: { id: t.userId },
            data: { passwordHash: await hash(input.password) },
          });
        });
        data = { message: "Password reset. You can now sign in." };
      }
      return NextResponse.json({ data }, { status });
    }
    const session = await auth();
    const user = await currentUser(session?.user?.id, root === "admin");
    if (root === "me") {
      if (method === "PATCH") {
        const input = z
          .object({
            name: z.string().trim().min(2).max(100).optional(),
            budgetPaise: z
              .number()
              .int()
              .positive()
              .max(100000000)
              .nullable()
              .optional(),
          })
          .strict()
          .parse(body);
        await db.user.update({ where: { id: user.id }, data: input });
      }
      data = await db.user.findUnique({
        where: { id: user.id },
        select: {
          id: true,
          name: true,
          email: true,
          budgetPaise: true,
          role: true,
        },
      });
    } else if (root === "addresses") {
      if (method === "GET")
        data = await db.address.findMany({ where: { userId: user.id } });
      else if (method === "POST") {
        data = await db.address.create({
          data: { ...addressSchema.parse(body), userId: user.id },
        });
        status = 201;
      } else {
        const owned = await db.address.findFirst({
          where: { id: sub, userId: user.id },
        });
        if (!owned) throw new AppError(404, "Address not found");
        data =
          method === "DELETE"
            ? await db.address.delete({ where: { id: sub } })
            : await db.address.update({
                where: { id: sub },
                data: addressSchema.parse(body),
              });
      }
    } else if (root === "wishlist") {
      if (method === "GET")
        data = await db.wishlistItem.findMany({
          where: { userId: user.id },
          include: { product: { include: { variants: true } } },
        });
      else if (method === "PUT")
        data = await db.wishlistItem.upsert({
          where: { userId_productId: { userId: user.id, productId: sub } },
          create: { userId: user.id, productId: sub },
          update: {},
        });
      else if (method === "DELETE")
        data = await db.wishlistItem.deleteMany({
          where: { userId: user.id, productId: sub },
        });
    } else if (root === "cart") {
      if (method === "GET") {
        const cart = await readCart(user.id);
        data =
          sub === "suggestions"
            ? suggestions(cart.lines, (await catalog()).products, cart.coupon)
            : cart;
      } else {
        if (sub === "lines") {
          const input = z
            .object({ version, quantity })
            .strict()
            .parse(
              method === "DELETE"
                ? {
                    version: Number(req.nextUrl.searchParams.get("version")),
                    quantity: 0,
                  }
                : body,
            );
          data = await mutateCart(user.id, input.version, {
            type: "line",
            variantId: action,
            quantity: input.quantity,
          });
        } else if (sub === "merge") {
          const input = z
            .object({
              version,
              lines: z
                .array(
                  z
                    .object({ variantId: id, quantity: quantity.min(1) })
                    .strict(),
                )
                .max(100),
            })
            .strict()
            .parse(body);
          data = await mutateCart(user.id, input.version, {
            type: "merge",
            lines: input.lines,
          });
        } else if (sub === "recipe") {
          const input = z
            .object({
              version,
              slug: id,
              servings: z.number().int().min(1).max(8),
              omittedIds: z.array(id).max(30),
            })
            .strict()
            .parse(body);
          data = await mutateCart(user.id, input.version, {
            type: "recipe",
            ...input,
          });
        } else if (sub === "swap") {
          const input = z
            .object({ version, from: id, to: id })
            .strict()
            .parse(body);
          data = await mutateCart(user.id, input.version, {
            type: "swap",
            ...input,
          });
        } else if (sub === "coupon") {
          const input = z
            .object({ version, code: z.string().max(40).optional() })
            .strict()
            .parse(
              method === "DELETE"
                ? { version: Number(req.nextUrl.searchParams.get("version")) }
                : body,
            );
          data = await mutateCart(user.id, input.version, {
            type: "coupon",
            code: input.code,
          });
        }
      }
    } else if (root === "orders") {
      if (method === "GET")
        data = sub
          ? await orderDetail(user.id, sub)
          : await db.order.findMany({
              where: { userId: user.id },
              include: orderInclude,
              orderBy: { createdAt: "desc" },
              take: 50,
            });
      else if (!sub) {
        const input = z
          .object({
            addressId: id,
            cartVersion: version,
            requestKey: z.uuid(),
            expectedTotalPaise: z.number().int().nonnegative(),
            budgetAcknowledged: z.boolean(),
          })
          .strict()
          .parse(body);
        data = await createOrder(user.id, input);
        status = 201;
      } else if (action === "simulate") {
        const input = z
          .object({
            simulationRef: id,
            outcome: z.enum(["SUCCESS", "FAILURE", "CANCEL"]),
          })
          .strict()
          .parse(body);
        data = await simulate(user.id, sub, input.simulationRef, input.outcome);
      } else if (action === "retry") data = await retryOrder(user.id, sub);
      else if (action === "cancel") data = await cancelOrder(user.id, sub);
    } else if (root === "admin") {
      if (sub === "stats" && method === "GET") data = await stats();
      else if (sub === "orders" && action && method === "PATCH") {
        const input = z
          .object({ status: z.enum(["PACKED", "SHIPPED", "DELIVERED"]) })
          .strict()
          .parse(body);
        data = await advanceOrder(user.id, action, input.status);
      } else data = await adminResource(sub, method, action, body);
    }
    if (data === undefined) throw new AppError(404, "Route not found");
    return NextResponse.json({ data }, { status });
  } catch (error) {
    if (error instanceof z.ZodError)
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION",
            message: error.issues
              .map((i) => `${i.path.join(".")}: ${i.message}`)
              .join("; "),
            fields: error.flatten(),
          },
        },
        { status: 400 },
      );
    if (error instanceof AppError)
      return NextResponse.json(
        { error: { code: error.code, message: error.message } },
        { status: error.status },
      );
    const code = (error as { code?: string }).code;
    if (code === "P2034" || code === "P2002")
      return NextResponse.json(
        {
          error: {
            code: "CONFLICT",
            message:
              "Another request changed this record. Reload and try again.",
          },
        },
        { status: 409 },
      );
    console.error(
      "Request failed",
      error instanceof Error ? error.name : "Unknown",
    );
    return NextResponse.json(
      {
        error: {
          code: "SERVER_ERROR",
          message:
            "Unable to complete request. Check database configuration or try again.",
        },
      },
      { status: 500 },
    );
  }
}
export {
  handle as GET,
  handle as POST,
  handle as PUT,
  handle as PATCH,
  handle as DELETE,
};
