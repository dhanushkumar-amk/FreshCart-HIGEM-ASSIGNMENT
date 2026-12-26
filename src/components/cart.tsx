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
    <div id="content" className="container page">
      <div className="page-heading">
        <div>
          <p className="muted">A good week starts here</p>
          <h1>Your basket</h1>
        </div>
        <Link href="/shop">
          Keep shopping <ArrowRight size={18} />
        </Link>
      </div>
      {!s.lines.length ? (
        <div className="empty">
          <ShoppingBasket size={52} />
          <h2>Your basket is waiting</h2>
          <p>Start with your favourites, or let a recipe write your list.</p>
          <div className="actions">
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
          <section>
            <div className="panel cart-lines">
              {s.lines.map((line) => {
                const p = s.products.find((p) =>
                    p.variants.some((v) => v.id === line.variantId),
                  ),
                  v = packs.find((v) => v.id === line.variantId);
                return (
                  <div className="cart-line" key={line.variantId}>
                    {p && (
                      <img
                        src={p.imagePath}
                        alt={p.name}
                        width={90}
                        height={90}
                      />
                    )}
                    <div className="line-description">
                      <h3>{p?.name ?? "Unavailable product"}</h3>
                      <span className="muted">
                        {v?.packSize} {v?.unit.toLowerCase()}
                      </span>
                      <strong>
                        {v ? money(price(v) * line.quantity) : "Unavailable"}
                      </strong>
                    </div>
                    <div className="stepper">
                      <button
                        disabled={s.busy}
                        aria-label={`Decrease ${p?.name}`}
                        onClick={() => {
                          void s
                            .change(line.variantId, line.quantity - 1)
                            .catch(() => {});
                        }}
                      >
                        <Minus size={15} />
                      </button>
                      <span>{line.quantity}</span>
                      <button
                        disabled={s.busy || line.quantity >= (v?.stock ?? 0)}
                        aria-label={`Increase ${p?.name}`}
                        onClick={() => {
                          void s
                            .change(line.variantId, line.quantity + 1)
                            .catch(() => {});
                        }}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                    <button
                      className="icon-button"
                      aria-label={`Remove ${p?.name}`}
                      disabled={s.busy}
                      onClick={() => {
                        void s.change(line.variantId, 0).catch(() => {});
                      }}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="panel">
              <div className="row">
                <h2>Smart swaps</h2>
                <Wallet size={24} />
              </div>
              <p className="muted">
                Savings include any changes to your coupon and delivery.
              </p>
              {swaps.length ? (
                swaps.slice(0, 4).map((swap) => {
                  const target = s.products.find((p) =>
                      p.variants.some((v) => v.id === swap.to),
                    ),
                    source = s.products.find((p) =>
                      p.variants.some((v) => v.id === swap.from),
                    ),
                    v = packs.find((v) => v.id === swap.to)!;
                  return (
                    <div className="swap-row" key={`${swap.from}-${swap.to}`}>
                      <div>
                        <strong>
                          {source?.name} → {target?.name}
                        </strong>
                        <p>
                          {swap.quantity} × {v.packSize} {v.unit.toLowerCase()}{" "}
                          · Basket {money(swap.before)} → {money(swap.after)}
                        </p>
                      </div>
                      <button
                        className="button secondary"
                        disabled={s.busy}
                        onClick={() => {
                          void s
                            .swap(swap.from, swap.to, swap.quantity)
                            .catch(() => {});
                        }}
                      >
                        Save {money(swap.saving)}
                      </button>
                    </div>
                  );
                })
              ) : (
                <p>No swaps reduce your final payable total right now.</p>
              )}
            </div>
          </section>
          <aside>
            <div className="panel">
              <h2>Order summary</h2>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{money(quote.subtotalPaise)}</span>
              </div>
              <div className="summary-row">
                <span>Discount {s.coupon?.code}</span>
                <span>−{money(quote.discountPaise)}</span>
              </div>
              <div className="summary-row">
                <span>Delivery</span>
                <span>
                  {quote.deliveryPaise ? money(quote.deliveryPaise) : "Free"}
                </span>
              </div>
              <p className="muted">Free delivery from ₹499 after discounts.</p>
              <form
                className="inline-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void s.setCoupon(coupon.toUpperCase()).catch(() => {});
                }}
              >
                <label className="sr-only" htmlFor="coupon">
                  Coupon code
                </label>
                <input
                  id="coupon"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="Coupon code"
                />
                <button disabled={s.busy} className="button secondary">
                  Apply
                </button>
              </form>
              {s.coupon && (
                <button
                  className="text-link"
                  onClick={() => {
                    void s.setCoupon("").catch(() => {});
                  }}
                >
                  Remove coupon
                </button>
              )}
              <div className="total-row">
                <strong>Total payable</strong>
                <strong>{money(quote.totalPaise)}</strong>
              </div>
              <Link
                className="button full"
                href={session ? "/checkout" : "/login?callbackUrl=/checkout"}
              >
                Continue to checkout <ArrowRight size={18} />
              </Link>
              <p className="muted">Simulation only. No real money collected.</p>
            </div>
          </aside>
        </div>
      )}
      <section className="panel budget-box">
        <div>
          <Wallet size={28} />
          <h2>Your budget, in view</h2>
          <p className="muted">
            Set a limit for this basket. We’ll help you keep an eye on it.
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void s
              .setBudget(budget ? Math.round(Number(budget) * 100) : 0)
              .catch(() => {});
          }}
        >
          <label htmlFor="budget">Basket budget (₹)</label>
          <div className="inline-form">
            <input
              id="budget"
              type="number"
              min="0.01"
              step="0.01"
              value={budget}
              placeholder={s.budget ? String(s.budget / 100) : "e.g. 150"}
              onChange={(e) => setBudget(e.target.value)}
            />
            <button className="button" disabled={s.busy}>
              Save budget
            </button>
          </div>
          {s.budget > 0 && (
            <>
              <progress
                max={100}
                value={Math.min(100, state.percent)}
                aria-label="Budget used"
              />
              <p className={state.warning ? "warning" : ""}>
                {Math.round(state.percent)}% used —{" "}
                {money(Math.abs(state.remaining))}{" "}
                {state.over ? "over budget" : "remaining"}
                {state.warning && !state.over
                  ? " · Approaching your limit"
                  : ""}
              </p>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  void s.setBudget(0).catch(() => {});
                }}
              >
                Remove budget
              </button>
            </>
          )}
        </form>
      </section>
    </div>
  );
}
