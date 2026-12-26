"use client";
import Link from "next/link";
import { useState } from "react";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBasket,
  ArrowRight,
  Wallet,
  Tag,
  Sparkles,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useStore } from "./store-provider";
import { totals, price, suggestions, budgetState } from "@/lib/domain";
import { money } from "@/lib/utils";

export function Cart() {
  const s = useStore(),
    { data: session } = useSession(),
    [coupon, setCoupon] = useState(""),
    [budget, setBudget] = useState("");
  const packs = s.products.flatMap((p) => p.variants),
    quote = totals(s.lines, packs, s.coupon),
    state = budgetState(s.budget, quote.totalPaise),
    swaps = suggestions(s.lines, s.products, s.coupon);

  return (
    <div id="content" className="container py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 m-0">
            Your basket
          </h1>
          <p className="text-sm text-slate-500 mt-1 m-0">
            {s.lines.reduce((n, l) => n + l.quantity, 0)} items · Free delivery
            over ₹499
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0c831f] hover:underline"
        >
          Keep shopping <ArrowRight size={15} />
        </Link>
      </div>

      {!s.lines.length ? (
        <div className="rounded-2xl border border-[#e8eaed] bg-[#f9fafb] p-12 text-center space-y-4">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f0f9f1] text-[#0c831f]">
            <ShoppingBasket size={28} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 m-0">
              Your basket is empty
            </h2>
            <p className="text-sm text-slate-500 mt-1 m-0">
              Start with your favourites, or let a recipe write your list.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link href="/shop" className="button">
              Shop groceries
            </Link>
            <Link href="/recipes" className="button secondary">
              Explore recipes
            </Link>
          </div>
        </div>
      ) : (
        <div className="two-column">
          <section className="space-y-5">
            <div className="rounded-2xl border border-[#e8eaed] bg-white divide-y divide-[#e8eaed]">
              {s.lines.map((line) => {
                const p = s.products.find((p) =>
                    p.variants.some((v) => v.id === line.variantId),
                  ),
                  v = packs.find((v) => v.id === line.variantId);
                return (
                  <div
                    key={line.variantId}
                    className="flex items-center gap-4 p-4"
                  >
                    {p && (
                      <Link
                        href={`/products/${p.slug}`}
                        className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f4f5f7]"
                      >
                        <img
                          src={p.imagePath}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 m-0 truncate">
                        {p?.name ?? "Unavailable product"}
                      </h3>
                      <span className="block text-xs text-slate-500">
                        {v?.packSize} {v?.unit.toLowerCase()}
                      </span>
                      <strong className="block text-sm font-bold tabular-nums text-slate-900 mt-1">
                        {v ? money(price(v) * line.quantity) : "Unavailable"}
                      </strong>
                    </div>
                    <div className="inline-flex items-center h-9 rounded-lg bg-[#0c831f] text-white overflow-hidden shrink-0">
                      <button
                        type="button"
                        disabled={s.busy}
                        aria-label={`Decrease ${p?.name}`}
                        onClick={() => {
                          void s
                            .change(line.variantId, line.quantity - 1)
                            .catch(() => {});
                        }}
                        className="grid h-9 w-8 place-items-center hover:bg-[#0a6c19]"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="min-w-6 text-center text-xs font-bold tabular-nums">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={s.busy || line.quantity >= (v?.stock ?? 0)}
                        aria-label={`Increase ${p?.name}`}
                        onClick={() => {
                          void s
                            .change(line.variantId, line.quantity + 1)
                            .catch(() => {});
                        }}
                        className="grid h-9 w-8 place-items-center hover:bg-[#0a6c19]"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${p?.name}`}
                      disabled={s.busy}
                      onClick={() => {
                        void s.change(line.variantId, 0).catch(() => {});
                      }}
                      className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors shrink-0"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Smart swaps */}
            <div className="rounded-2xl border border-[#e8eaed] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f0f9f1] text-[#0c831f]">
                    <Sparkles size={16} />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 m-0">
                      Smart swaps
                    </h2>
                    <p className="text-xs text-slate-500 m-0">
                      Savings include coupon &amp; delivery changes.
                    </p>
                  </div>
                </div>
              </div>
              {swaps.length ? (
                <div className="divide-y divide-[#e8eaed]">
                  {swaps.slice(0, 4).map((swap) => {
                    const target = s.products.find((p) =>
                        p.variants.some((v) => v.id === swap.to),
                      ),
                      source = s.products.find((p) =>
                        p.variants.some((v) => v.id === swap.from),
                      ),
                      v = packs.find((v) => v.id === swap.to)!;
                    return (
                      <div
                        key={`${swap.from}-${swap.to}`}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div>
                          <strong className="text-sm font-semibold text-slate-900">
                            {source?.name} → {target?.name}
                          </strong>
                          <p className="text-xs text-slate-500 m-0 mt-0.5 tabular-nums">
                            {swap.quantity} × {v.packSize}{" "}
                            {v.unit.toLowerCase()} · Basket{" "}
                            {money(swap.before)} → {money(swap.after)}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={s.busy}
                          onClick={() => {
                            void s
                              .swap(swap.from, swap.to, swap.quantity)
                              .catch(() => {});
                          }}
                          className="h-8 px-3.5 rounded-lg border border-[#0c831f] bg-[#f4fbf5] text-[#0c831f] text-xs font-bold hover:bg-[#0c831f] hover:text-white transition-colors"
                        >
                          Save {money(swap.saving)}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-500 m-0">
                  No swaps reduce your final payable total right now.
                </p>
              )}
            </div>
          </section>

          <aside className="space-y-5 lg:sticky lg:top-32">
            <div className="rounded-2xl border border-[#e8eaed] bg-white p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900 m-0">
                Order summary
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-slate-900">
                    {money(quote.subtotalPaise)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount {s.coupon?.code}</span>
                  <span className="tabular-nums font-medium text-[#0c831f]">
                    −{money(quote.discountPaise)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery</span>
                  <span className="tabular-nums font-medium text-slate-900">
                    {quote.deliveryPaise ? money(quote.deliveryPaise) : "Free"}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-500 m-0">
                Free delivery from ₹499 after discounts.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void s.setCoupon(coupon.toUpperCase()).catch(() => {});
                }}
                className="flex gap-2"
              >
                <label className="sr-only" htmlFor="coupon">
                  Coupon code
                </label>
                <div className="flex flex-1 items-center gap-2 h-10 px-3 rounded-xl bg-[#f4f5f7] border border-transparent focus-within:bg-white focus-within:border-[#0c831f]">
                  <Tag size={14} className="text-slate-400 shrink-0" />
                  <input
                    id="coupon"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="Coupon code (SAVE10)"
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
                <button disabled={s.busy} className="button secondary h-10 px-4">
                  Apply
                </button>
              </form>
              {s.coupon && (
                <button
                  type="button"
                  className="text-link text-xs"
                  onClick={() => {
                    void s.setCoupon("").catch(() => {});
                  }}
                >
                  Remove coupon
                </button>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-[#e8eaed]">
                <strong className="text-sm font-bold text-slate-900">
                  Total payable
                </strong>
                <strong className="text-xl font-bold tabular-nums text-slate-900">
                  {money(quote.totalPaise)}
                </strong>
              </div>

              <Link
                className="button full h-11"
                href={session ? "/checkout" : "/login?callbackUrl=/checkout"}
              >
                Continue to checkout <ArrowRight size={16} />
              </Link>
              <p className="text-center text-xs text-slate-400 m-0">
                Simulation only · No real money collected
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Smart budget meter */}
      <section className="rounded-2xl border border-[#e8eaed] bg-[#f9fafb] p-5 sm:p-6 grid gap-6 md:grid-cols-2 items-center">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fffbeb] text-[#b45309]">
            <Wallet size={20} />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 m-0">
              Your budget, in view
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Set a limit for this basket. We’ll warn you if you go over.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void s
              .setBudget(budget ? Math.round(Number(budget) * 100) : 0)
              .catch(() => {});
          }}
          className="space-y-3"
        >
          <label
            htmlFor="budget"
            className="text-xs font-semibold text-slate-700 block"
          >
            Basket budget (₹)
          </label>
          <div className="flex gap-2">
            <input
              id="budget"
              type="number"
              min="0.01"
              step="0.01"
              value={budget}
              placeholder={s.budget ? String(s.budget / 100) : "e.g. 150"}
              onChange={(e) => setBudget(e.target.value)}
              className="flex-1 h-10 px-3 rounded-xl bg-white border border-[#e5e7eb] text-sm outline-none focus:border-[#0c831f]"
            />
            <button className="button h-10 px-4" disabled={s.busy}>
              Save budget
            </button>
          </div>
          {s.budget > 0 && (
            <div className="space-y-2 pt-1">
              <progress
                max={100}
                value={Math.min(100, state.percent)}
                aria-label="Budget used"
                className="w-full h-2.5 rounded-full overflow-hidden accent-[#0c831f]"
              />
              <div className="flex items-center justify-between gap-2 text-xs">
                <p
                  className={`m-0 font-semibold tabular-nums ${
                    state.warning || state.over
                      ? "text-[#b45309]"
                      : "text-[#0c831f]"
                  }`}
                >
                  {Math.round(state.percent)}% used —{" "}
                  {money(Math.abs(state.remaining))}{" "}
                  {state.over ? "over budget" : "remaining"}
                  {state.warning && !state.over
                    ? " · Approaching your limit"
                    : ""}
                </p>
                <button
                  type="button"
                  className="text-link text-xs"
                  onClick={() => {
                    void s.setBudget(0).catch(() => {});
                  }}
                >
                  Remove budget
                </button>
              </div>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
