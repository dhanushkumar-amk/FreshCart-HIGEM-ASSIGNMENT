"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  CheckCircle2,
  Printer,
  Package,
  RefreshCw,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";
import { useStore } from "./store-provider";
import { totals } from "@/lib/domain";
import { money } from "@/lib/utils";
import { api } from "@/lib/api";
import { AddressBook, LoginRequired, type Address } from "./account";

export type OrderView = {
  id: string;
  status: string;
  createdAt: string;
  expiresAt: string;
  totalPaise: number;
  subtotalPaise: number;
  discountPaise: number;
  deliveryPaise: number;
  couponCode: string | null;
  addressSnapshot: Omit<Address, "id">;
  lines: {
    id: string;
    name: string;
    sku: string;
    quantity: number;
    packSize: number;
    unit: string;
    unitPricePaise: number;
  }[];
  attempts: {
    id: string;
    simulationRef: string;
    outcome: string;
    createdAt: string;
  }[];
  events: { id: string; status: string; createdAt: string }[];
};

export function SimulationBanner() {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-xs text-[#92400e]">
      <ShieldAlert size={16} className="shrink-0" />
      <strong className="font-semibold">
        Dodo Payments — simulation only · No real money
      </strong>
      <span className="opacity-80">
        Student mock. No payment is collected.
      </span>
    </div>
  );
}

export function Checkout() {
  const { status } = useSession(),
    s = useStore(),
    router = useRouter();
  const [addressId, setAddress] = useState(""),
    [addressDetail, setAddressDetail] = useState<Address | null>(null),
    [ack, setAck] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [requestKey] = useState(() => crypto.randomUUID());
  const quote = totals(
      s.lines,
      s.products.flatMap((p) => p.variants),
      s.coupon,
    ),
    over = s.budget > 0 && quote.totalPaise > s.budget;
  if (status === "unauthenticated") return <LoginRequired />;

  async function place() {
    setBusy(true);
    setError("");
    try {
      const o = await api<OrderView>("orders", "POST", {
        addressId,
        cartVersion: s.version,
        requestKey,
        expectedTotalPaise: quote.totalPaise,
        budgetAcknowledged: ack,
      });
      router.push(`/checkout/simulate/${o.id}`);
    } catch (e) {
      setError((e as Error).message);
      await s.refresh().catch(() => {});
    } finally {
      setBusy(false);
    }
  }

  return (
    <div id="content" className="container py-6 sm:py-8 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 m-0">
        Review your order
      </h1>
      <SimulationBanner />
      <div className="two-column">
        <AddressBook
          onSelect={(id, address) => {
            setAddress(id);
            setAddressDetail(address);
          }}
        />
        <aside className="rounded-2xl border border-[#e8eaed] bg-white p-5 sm:p-6 space-y-4 lg:sticky lg:top-32">
          <h2 className="text-base font-bold text-slate-900 m-0">
            Your final review
          </h2>
          {addressDetail ? (
            <div className="rounded-xl bg-[#f4f5f7] p-3.5 text-xs text-slate-600 leading-relaxed">
              <strong className="block text-slate-900 text-sm mb-0.5">
                Deliver to {addressDetail.recipient}
              </strong>
              {addressDetail.street}
              <br />
              {addressDetail.city}, {addressDetail.state} {addressDetail.pin}
            </div>
          ) : (
            <p className="text-sm text-slate-500 m-0">
              Select a saved address or add one.
            </p>
          )}
          <div className="divide-y divide-[#e8eaed] text-sm">
            {s.lines.map((l) => {
              const p = s.products.find((p) =>
                p.variants.some((v) => v.id === l.variantId),
              );
              return (
                <div
                  key={l.variantId}
                  className="flex justify-between py-2 text-slate-700"
                >
                  <span>{p?.name}</span>
                  <span className="tabular-nums text-slate-500">
                    × {l.quantity}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="space-y-1.5 text-sm pt-2 border-t border-[#e8eaed]">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{money(quote.subtotalPaise)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Discount</span>
              <span className="tabular-nums text-[#0c831f]">
                −{money(quote.discountPaise)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery</span>
              <span className="tabular-nums">{money(quote.deliveryPaise)}</span>
            </div>
          </div>
          <div className="flex justify-between items-center pt-3 border-t border-[#e8eaed]">
            <strong className="text-sm font-bold text-slate-900">
              Total payable
            </strong>
            <strong className="text-xl font-bold tabular-nums text-slate-900">
              {money(quote.totalPaise)}
            </strong>
          </div>
          {over && (
            <label className="flex items-start gap-2.5 rounded-xl bg-[#fffbeb] border border-[#fde68a] p-3 text-xs text-[#92400e] cursor-pointer">
              <input
                type="checkbox"
                checked={ack}
                onChange={(e) => setAck(e.target.checked)}
                className="mt-0.5 accent-[#b45309]"
              />
              <span>
                I acknowledge this basket is{" "}
                {money(quote.totalPaise - s.budget)} over my budget.
              </span>
            </label>
          )}
          <button
            className="button full h-11"
            disabled={busy || !addressId || !s.lines.length || (over && !ack)}
            onClick={() => {
              void place();
            }}
          >
            {busy ? "Creating order…" : "Place simulated order"}
          </button>
          {error && (
            <p role="alert" className="field-error m-0">
              {error}
            </p>
          )}
          <Link
            href="/cart"
            className="block text-center text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            Return to cart
          </Link>
        </aside>
      </div>
    </div>
  );
}

export function Simulator({ id }: { id: string }) {
  const [order, setOrder] = useState<OrderView | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const s = useStore(),
    router = useRouter();
  useEffect(() => {
    void api<OrderView>(`orders/${id}`)
      .then(setOrder)
      .catch((e) => setError(e.message));
  }, [id]);

  async function outcome(value: string) {
    setBusy(true);
    setError("");
    try {
      const o = await api<OrderView>(`orders/${id}/simulate`, "POST", {
        simulationRef: order!.attempts.at(-1)!.simulationRef,
        outcome: value,
      });
      setOrder(o);
      await s.refresh();
      if (value !== "FAILURE") router.push(`/orders/${id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div id="content" className="container py-12 flex justify-center">
      <div className="w-full max-w-md rounded-2xl border border-[#e8eaed] bg-white p-6 space-y-5 shadow-sm">
        <SimulationBanner />
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 m-0">
            Choose a test outcome
          </h1>
          <p className="text-sm text-slate-500 mt-1 m-0">
            This local screen simulates a checkout response. It is not connected
            to Dodo Payments.
          </p>
        </div>
        {order && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#f4f5f7] p-4 space-y-1">
              <p className="text-xs text-slate-500 m-0">Order {order.id}</p>
              <h2 className="text-3xl font-bold tabular-nums text-slate-900 m-0">
                {money(order.totalPaise)}
              </h2>
              <code className="block text-[11px] text-slate-500 break-all pt-1">
                {order.attempts.at(-1)?.simulationRef}
              </code>
            </div>
            {order.status === "PENDING_PAYMENT" &&
            order.attempts.at(-1)?.outcome === "PENDING" ? (
              <div className="stack">
                <button
                  disabled={busy}
                  className="button h-11"
                  onClick={() => {
                    void outcome("SUCCESS");
                  }}
                >
                  Simulate success
                </button>
                <button
                  disabled={busy}
                  className="button secondary h-10"
                  onClick={() => {
                    void outcome("FAILURE");
                  }}
                >
                  Simulate failure
                </button>
                <button
                  disabled={busy}
                  className="button secondary h-10"
                  onClick={() => {
                    void outcome("CANCEL");
                  }}
                >
                  Simulate cancellation
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-800 m-0">
                  {order.attempts.at(-1)?.outcome === "FAILURE"
                    ? "Simulated failure. Your cart is preserved."
                    : `Order ${order.status.toLowerCase()}`}
                </p>
                {order.status === "PENDING_PAYMENT" && (
                  <button
                    className="button full h-11"
                    disabled={busy}
                    onClick={() => {
                      setBusy(true);
                      void api<OrderView>(`orders/${id}/retry`, "POST", {})
                        .then(setOrder)
                        .catch((e) => setError(e.message))
                        .finally(() => setBusy(false));
                    }}
                  >
                    Start a new attempt
                  </button>
                )}
                <Link
                  href={`/orders/${id}`}
                  className="block text-center text-sm font-semibold text-[#0c831f] hover:underline"
                >
                  View order
                </Link>
              </div>
            )}
          </div>
        )}
        {error && (
          <p className="field-error m-0" role="alert">
            {error}
          </p>
        )}
        <Link
          href="/cart"
          className="block text-center text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          Return to your cart
        </Link>
      </div>
    </div>
  );
}

export function Orders() {
  const { status } = useSession(),
    [orders, setOrders] = useState<OrderView[]>([]),
    [error, setError] = useState("");
  useEffect(() => {
    if (status === "authenticated")
      void api<OrderView[]>("orders")
        .then(setOrders)
        .catch((e) => setError(e.message));
  }, [status]);
  if (status === "unauthenticated") return <LoginRequired />;

  return (
    <div id="content" className="container py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 m-0">
          Your orders
        </h1>
        <p className="text-sm text-slate-500 mt-1 m-0">
          Every order here is simulated.
        </p>
      </div>
      {error && <p role="alert" className="field-error">{error}</p>}
      {orders.length ? (
        <div className="rounded-2xl border border-[#e8eaed] bg-white divide-y divide-[#e8eaed]">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/orders/${o.id}`}
              className="flex flex-wrap items-center gap-4 p-4 hover:bg-[#f9fafb] transition-colors"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f0f9f1] text-[#0c831f] shrink-0">
                <Package size={18} />
              </span>
              <div className="flex-1 min-w-44">
                <strong className="block text-sm font-semibold text-slate-900 break-all">
                  {o.id}
                </strong>
                <span className="text-xs text-slate-500">
                  {new Date(o.createdAt).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })}
                </span>
              </div>
              <span className="rounded-full bg-[#f4f5f7] px-3 py-1 text-xs font-semibold text-slate-700">
                {o.status.replaceAll("_", " ")}
              </span>
              <strong className="text-sm font-bold tabular-nums text-slate-900 min-w-20 text-right">
                {money(o.totalPaise)}
              </strong>
              <ArrowRight size={15} className="text-slate-400" />
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#e8eaed] bg-[#f9fafb] p-12 text-center space-y-3">
          <h2 className="text-lg font-bold text-slate-900 m-0">
            No orders yet
          </h2>
          <p className="text-sm text-slate-500 m-0">
            Your first simulated order starts with a basket.
          </p>
          <div className="pt-2">
            <Link className="button" href="/shop">
              Shop groceries
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function OrderDetail({ id }: { id: string }) {
  const [order, setOrder] = useState<OrderView | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  function load() {
    void api<OrderView>(`orders/${id}`)
      .then(setOrder)
      .catch((e) => setError(e.message));
  }
  useEffect(() => {
    void api<OrderView>(`orders/${id}`)
      .then(setOrder)
      .catch((e) => setError(e.message));
  }, [id]);

  return (
    <div id="content" className="container py-6 sm:py-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 m-0">
          Order receipt
        </h1>
        <div className="flex flex-wrap gap-2 no-print">
          <button
            className="button secondary h-9 text-xs"
            onClick={() => window.print()}
          >
            <Printer size={15} /> Print / Save as PDF
          </button>
          <button className="button secondary h-9 text-xs" onClick={load}>
            <RefreshCw size={14} /> Refresh status
          </button>
        </div>
      </div>

      <SimulationBanner />
      {error && (
        <p role="alert" className="field-error m-0">
          {error}
        </p>
      )}

      {order && (
        <>
          <div className="invoice-watermark">DEMO • NO PAYMENT COLLECTED</div>
          <div className="two-column">
            <section className="rounded-2xl border border-[#e8eaed] bg-white p-5 sm:p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 m-0 break-all">
                  {order.id}
                </h2>
                <p className="text-sm text-slate-600 m-0">
                  Status:{" "}
                  <strong className="text-slate-900">
                    {order.status.replaceAll("_", " ")}
                  </strong>
                </p>
                <p className="text-xs text-slate-500 m-0">
                  {new Date(order.createdAt).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })}
                </p>
                <p className="text-xs text-slate-500 m-0 break-all">
                  Simulation reference:{" "}
                  {order.attempts.find((a) => a.outcome === "SUCCESS")
                    ?.simulationRef ?? order.attempts.at(-1)?.simulationRef}
                </p>
              </div>

              <div className="divide-y divide-[#e8eaed] border-y border-[#e8eaed]">
                {order.lines.map((l) => (
                  <div
                    key={l.id}
                    className="flex items-start justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <strong className="block font-semibold text-slate-900">
                        {l.name}
                      </strong>
                      <span className="text-xs text-slate-500">
                        {l.quantity} × {l.packSize} {l.unit.toLowerCase()} at{" "}
                        {money(l.unitPricePaise)}
                      </span>
                    </div>
                    <b className="tabular-nums text-slate-900">
                      {money(l.unitPricePaise * l.quantity)}
                    </b>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">
                    {money(order.subtotalPaise)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount {order.couponCode}</span>
                  <span className="tabular-nums text-[#0c831f]">
                    −{money(order.discountPaise)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery</span>
                  <span className="tabular-nums">
                    {money(order.deliveryPaise)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#e8eaed] text-base">
                  <strong className="font-bold text-slate-900">Total</strong>
                  <strong className="font-bold tabular-nums text-slate-900">
                    {money(order.totalPaise)}
                  </strong>
                </div>
              </div>

              <div className="rounded-xl bg-[#f4f5f7] p-4 text-xs text-slate-600 leading-relaxed">
                <h3 className="text-xs font-bold text-slate-900 m-0 mb-1">
                  Delivery details
                </h3>
                {order.addressSnapshot.recipient}
                <br />
                {order.addressSnapshot.street}
                <br />
                {order.addressSnapshot.city}, {order.addressSnapshot.state}{" "}
                {order.addressSnapshot.pin}
              </div>
            </section>

            <aside className="rounded-2xl border border-[#e8eaed] bg-white p-5 sm:p-6 space-y-5">
              <h2 className="text-base font-bold text-slate-900 m-0">
                Order timeline
              </h2>
              <div className="space-y-3">
                {order.events.map((e) => (
                  <div key={e.id} className="flex items-start gap-3">
                    <CheckCircle2
                      size={18}
                      className="text-[#0c831f] mt-0.5 shrink-0"
                    />
                    <div>
                      <strong className="block text-sm font-semibold text-slate-900">
                        {e.status.replaceAll("_", " ")}
                      </strong>
                      <span className="text-xs text-slate-500">
                        {new Date(e.createdAt).toLocaleString("en-IN", {
                          timeZone: "Asia/Kolkata",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              {order.attempts.some((a) => a.outcome === "REVERSAL") && (
                <p className="rounded-xl bg-[#fffbeb] p-3 text-xs text-[#92400e] m-0">
                  Simulated reversal recorded. No real refund or payment exists.
                </p>
              )}
              <div className="stack no-print">
                {order.status === "PENDING_PAYMENT" && (
                  <Link className="button" href={`/checkout/simulate/${id}`}>
                    Continue / retry simulation
                  </Link>
                )}
                {["PENDING_PAYMENT", "CONFIRMED"].includes(order.status) && (
                  <button
                    disabled={busy}
                    className="button secondary"
                    onClick={() => {
                      if (!window.confirm("Cancel this simulated order?"))
                        return;
                      setBusy(true);
                      void api<OrderView>(`orders/${id}/cancel`, "POST", {})
                        .then(setOrder)
                        .catch((e) => setError(e.message))
                        .finally(() => setBusy(false));
                    }}
                  >
                    Cancel order
                  </button>
                )}
                <Link
                  href="/orders"
                  className="text-center text-xs font-semibold text-slate-500 hover:text-slate-900 pt-1"
                >
                  All orders
                </Link>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
