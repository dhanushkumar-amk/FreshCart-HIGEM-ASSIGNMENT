"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { CheckCircle2, Printer, Package } from "lucide-react";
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
    <div className="simulation-banner">
      <strong>Dodo Payments — simulation only · No real money</strong>
      <span>Student mock. No payment is collected.</span>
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
    <div id="content" className="container page">
      <h1>Review your order</h1>
      <SimulationBanner />
      <div className="two-column">
        <AddressBook
          onSelect={(id, address) => {
            setAddress(id);
            setAddressDetail(address);
          }}
        />
        <aside className="panel">
          <h2>Your final review</h2>
          {addressDetail ? (
            <p>
              <strong>Deliver to {addressDetail.recipient}</strong>
              <br />
              {addressDetail.street}
              <br />
              {addressDetail.city}, {addressDetail.state} {addressDetail.pin}
            </p>
          ) : (
            <p>Select a saved address or add one.</p>
          )}
          {s.lines.map((l) => {
            const p = s.products.find((p) =>
              p.variants.some((v) => v.id === l.variantId),
            );
            return (
              <div className="summary-row" key={l.variantId}>
                <span>{p?.name}</span>
                <span>× {l.quantity}</span>
              </div>
            );
          })}
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{money(quote.subtotalPaise)}</span>
          </div>
          <div className="summary-row">
            <span>Discount</span>
            <span>−{money(quote.discountPaise)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery</span>
            <span>{money(quote.deliveryPaise)}</span>
          </div>
          <div className="total-row">
            <strong>Total payable</strong>
            <strong>{money(quote.totalPaise)}</strong>
          </div>
          {over && (
            <label className="check-row warning">
              <input
                type="checkbox"
                checked={ack}
                onChange={(e) => setAck(e.target.checked)}
              />
              I acknowledge this basket is {money(quote.totalPaise - s.budget)}{" "}
              over my budget.
            </label>
          )}
          <button
            className="button full"
            disabled={busy || !addressId || !s.lines.length || (over && !ack)}
            onClick={() => {
              void place();
            }}
          >
            {busy ? "Creating order…" : "Place simulated order"}
          </button>
          <p role="alert" className="field-error">
            {error}
          </p>
          <Link href="/cart">Return to cart</Link>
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
    <div id="content" className="container page">
      <div className="auth-panel simulator">
        <SimulationBanner />
        <h1>Choose a test outcome</h1>
        <p>
          This local screen simulates a checkout response. It is not connected
          to Dodo Payments.
        </p>
        {order && (
          <>
            <p>Order {order.id}</p>
            <h2>{money(order.totalPaise)}</h2>
            <code>{order.attempts.at(-1)?.simulationRef}</code>
            {order.status === "PENDING_PAYMENT" &&
            order.attempts.at(-1)?.outcome === "PENDING" ? (
              <div className="stack">
                <button
                  disabled={busy}
                  className="button"
                  onClick={() => {
                    void outcome("SUCCESS");
                  }}
                >
                  Simulate success
                </button>
                <button
                  disabled={busy}
                  className="button secondary"
                  onClick={() => {
                    void outcome("FAILURE");
                  }}
                >
                  Simulate failure
                </button>
                <button
                  disabled={busy}
                  className="button secondary"
                  onClick={() => {
                    void outcome("CANCEL");
                  }}
                >
                  Simulate cancellation
                </button>
              </div>
            ) : (
              <>
                <p>
                  {order.attempts.at(-1)?.outcome === "FAILURE"
                    ? "Simulated failure. Your cart is preserved."
                    : `Order ${order.status.toLowerCase()}`}
                </p>
                {order.status === "PENDING_PAYMENT" && (
                  <button
                    className="button"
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
                <Link href={`/orders/${id}`}>View order</Link>
              </>
            )}
          </>
        )}
        <p className="field-error" role="alert">
          {error}
        </p>
        <Link href="/cart">Return to your cart</Link>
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
    <div id="content" className="container page">
      <h1>Your orders</h1>
      <p className="muted">Every order here is simulated.</p>
      <p role="alert">{error}</p>
      {orders.length ? (
        <div className="panel">
          {orders.map((o) => (
            <Link className="order-row" key={o.id} href={`/orders/${o.id}`}>
              <Package />
              <div>
                <strong>{o.id}</strong>
                <p>
                  {new Date(o.createdAt).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })}
                </p>
              </div>
              <span>{o.status.replaceAll("_", " ")}</span>
              <strong>{money(o.totalPaise)}</strong>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty">
          <h2>Your first order starts with a basket</h2>
          <Link className="button" href="/shop">
            Shop groceries
          </Link>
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
    <div id="content" className="container page invoice">
      <div className="page-heading">
        <h1>Order receipt</h1>
        <div className="actions no-print">
          <button className="button secondary" onClick={() => window.print()}>
            <Printer size={17} /> Print / Save as PDF
          </button>
          <button className="button secondary" onClick={load}>
            Refresh status
          </button>
        </div>
      </div>
      <SimulationBanner />
      <p role="alert" className="field-error">
        {error}
      </p>
      {order && (
        <>
          <div className="invoice-watermark">DEMO • NO PAYMENT COLLECTED</div>
          <div className="two-column">
            <section className="panel">
              <h2>{order.id}</h2>
              <p>
                Status: <strong>{order.status.replaceAll("_", " ")}</strong>
              </p>
              <p>
                {new Date(order.createdAt).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })}
              </p>
              <p className="wrap">
                Simulation reference:{" "}
                {order.attempts.find((a) => a.outcome === "SUCCESS")
                  ?.simulationRef ?? order.attempts.at(-1)?.simulationRef}
              </p>
              {order.lines.map((l) => (
                <div className="preview-line" key={l.id}>
                  <strong>{l.name}</strong>
                  <span>
                    {l.quantity} × {l.packSize} {l.unit.toLowerCase()} at{" "}
                    {money(l.unitPricePaise)}
                  </span>
                  <b>{money(l.unitPricePaise * l.quantity)}</b>
                </div>
              ))}
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{money(order.subtotalPaise)}</span>
              </div>
              <div className="summary-row">
                <span>Discount {order.couponCode}</span>
                <span>−{money(order.discountPaise)}</span>
              </div>
              <div className="summary-row">
                <span>Delivery</span>
                <span>{money(order.deliveryPaise)}</span>
              </div>
              <div className="total-row">
                <strong>Total</strong>
                <strong>{money(order.totalPaise)}</strong>
              </div>
              <h3>Delivery details</h3>
              <p>
                {order.addressSnapshot.recipient}
                <br />
                {order.addressSnapshot.street}
                <br />
                {order.addressSnapshot.city}, {order.addressSnapshot.state}{" "}
                {order.addressSnapshot.pin}
              </p>
            </section>
            <aside className="panel">
              <h2>Order timeline</h2>
              {order.events.map((e) => (
                <div className="timeline-event" key={e.id}>
                  <CheckCircle2 size={19} />
                  <div>
                    <strong>{e.status.replaceAll("_", " ")}</strong>
                    <p>
                      {new Date(e.createdAt).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}
                    </p>
                  </div>
                </div>
              ))}
              {order.attempts.some((a) => a.outcome === "REVERSAL") && (
                <p>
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
                <Link href="/orders">All orders</Link>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
