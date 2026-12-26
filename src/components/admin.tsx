"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  RefreshCw,
  Plus,
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  IndianRupee,
  X,
  Eye,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import { api } from "@/lib/api";
import { money } from "@/lib/utils";

type RecordData = Record<string, unknown>;

const templates: Record<string, RecordData> = {
  products: {
    name: "",
    slug: "",
    description: "",
    categoryId: "produce",
    ingredientKey: "",
    imagePath: "/products/fallback.svg",
    featured: false,
    active: true,
  },
  variants: {
    productId: "",
    sku: "",
    unit: "G",
    packSize: 250,
    pricePaise: 1000,
    salePaise: null,
    stock: 10,
    active: true,
  },
  categories: { name: "", slug: "", active: true },
  coupons: {
    code: "",
    percent: 10,
    minSubtotalPaise: 30000,
    startsAt: "2026-01-01",
    endsAt: "2027-12-31",
    active: true,
  },
  recipes: {
    name: "",
    slug: "",
    baseServings: 2,
    instructions: "",
    ingredients: [{ ingredientKey: "tomato", unit: "G", baseQuantity: 100 }],
  },
};

const labels: Record<string, string> = {
  categoryId: "Category ID",
  productId: "Product ID",
  ingredientKey: "Ingredient key",
  imagePath: "Image path",
  packSize: "Pack size",
  pricePaise: "List price (paise)",
  salePaise: "Sale price (paise, optional)",
  minSubtotalPaise: "Minimum subtotal (paise)",
  startsAt: "Starts at",
  endsAt: "Ends at",
  baseServings: "Base servings",
  ingredients: "Ingredients (JSON list)",
};

const navTabs = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "products", label: "Products", icon: Package },
  { key: "categories", label: "Categories", icon: Tags },
  { key: "orders", label: "Orders", icon: ShoppingBag },
  { key: "customers", label: "Customers", icon: Users },
] as const;

type Stats = {
  revenue: { date: string; revenue: number }[];
  lowStock: {
    id: string;
    sku: string;
    stock: number;
    product: { name: string };
  }[];
  orderCounts: { status: string; _count: number }[];
};

function statusBadgeClass(status: string) {
  switch (status) {
    case "DELIVERED":
      return "bg-[#f0f9f1] text-[#0c831f]";
    case "SHIPPED":
      return "bg-purple-50 text-purple-700";
    case "PACKED":
      return "bg-amber-50 text-amber-700";
    case "CONFIRMED":
      return "bg-blue-50 text-blue-700";
    case "CANCELLED":
    case "EXPIRED":
      return "bg-red-50 text-red-600";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

export function Admin({ resource = "dashboard" }: { resource?: string }) {
  const [records, setRecords] = useState<RecordData[]>([]),
    [categories, setCategories] = useState<{ id: string; name: string }[]>([]),
    [stats, setStats] = useState<Stats | null>(null),
    [form, setForm] = useState<RecordData | null>(null),
    [selectedOrder, setSelectedOrder] = useState<RecordData | null>(null),
    [editing, setEditing] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [loaded, setLoaded] = useState(false),
    [query, setQuery] = useState("");

  async function load() {
    setError("");
    try {
      if (resource === "dashboard") setStats(await api<Stats>("admin/stats"));
      else setRecords(await api<RecordData[]>(`admin/${resource}`));
      setLoaded(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    let active = true;
    void api<Stats | RecordData[]>(
      resource === "dashboard" ? "admin/stats" : `admin/${resource}`,
    )
      .then((data) => {
        if (!active) return;
        if (resource === "dashboard") setStats(data as Stats);
        else setRecords(data as RecordData[]);
        setLoaded(true);
        setForm(null);
        setSelectedOrder(null);
        setQuery("");
      })
      .catch((e) => setError(e.message));
    if (resource === "products") {
      void api<{ id: string; name: string }[]>("admin/categories")
        .then((cats) => {
          if (active) setCategories(cats);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [resource]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = { ...form };
      if (resource === "products" && !body.slug && typeof body.name === "string") {
        body.slug = body.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      }
      if (resource === "products" && !body.ingredientKey && typeof body.slug === "string") {
        body.ingredientKey = body.slug;
      }
      if (typeof body.ingredients === "string")
        body.ingredients = JSON.parse(body.ingredients);
      await api(
        `admin/${resource}${editing ? `/${editing}` : ""}`,
        editing ? "PATCH" : "POST",
        body,
      );
      setForm(null);
      setEditing("");
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function edit(r: RecordData) {
    const fields = Object.keys(templates[resource]);
    setForm(
      Object.fromEntries(
        fields.map((k) => [
          k,
          k === "ingredients"
            ? JSON.stringify(
                (r[k] as RecordData[]).map((i) => ({
                  ingredientKey: i.ingredientKey,
                  unit: i.unit,
                  baseQuantity: i.baseQuantity,
                })),
                null,
                2,
              )
            : r[k],
        ]),
      ),
    );
    setEditing(String(r.id));
  }

  const createLabel = `Create ${
    ({ categories: "category" } as Record<string, string>)[resource] ??
    resource.replace(/s$/, "")
  }`;

  const filtered = records.filter((r) => {
    if (!query.trim()) return true;
    const hay = `${r.name ?? ""} ${r.slug ?? ""} ${r.email ?? ""} ${r.id ?? ""} ${r.status ?? ""} ${r.sku ?? ""} ${r.code ?? ""}`.toLowerCase();
    return hay.includes(query.toLowerCase());
  });

  const totalRevenue =
    stats?.revenue.reduce((sum, day) => sum + Number(day.revenue || 0), 0) ?? 0;

  return (
    <div id="content" className="container py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#0c831f]">
            Store administration
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1 m-0">
            {resource === "dashboard"
              ? "Store overview"
              : resource[0].toUpperCase() + resource.slice(1)}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            className="button secondary h-9 px-3.5 text-xs"
            onClick={() => {
              void load();
            }}
          >
            <RefreshCw size={14} /> Refresh data
          </button>
          {loaded && resource !== "dashboard" && templates[resource] && (
            <button
              type="button"
              className="button h-9 px-4 text-xs"
              onClick={() => {
                setEditing("");
                setForm({
                  ...templates[resource],
                  ...(resource === "recipes"
                    ? {
                        ingredients: JSON.stringify(
                          templates.recipes.ingredients,
                          null,
                          2,
                        ),
                      }
                    : {}),
                });
              }}
            >
              <Plus size={15} /> {createLabel}
            </button>
          )}
        </div>
      </div>

      {/* Essential navigation tabs */}
      <nav
        aria-label="Admin navigation"
        className="flex gap-1.5 overflow-x-auto border-b border-[#e8eaed] pb-3"
      >
        {navTabs.map(({ key, label, icon: Icon }) => {
          const active = resource === key;
          return (
            <Link
              key={key}
              href={key === "dashboard" ? "/admin" : `/admin/${key}`}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                active
                  ? "bg-[#0c831f] text-white"
                  : "text-slate-600 hover:bg-[#f4f5f7] hover:text-slate-900"
              }`}
            >
              <Icon size={15} />
              {label}
            </Link>
          );
        })}
      </nav>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {!loaded && !error && (
        <div className="rounded-2xl border border-[#e8eaed] bg-white p-10 text-center text-sm text-slate-500">
          Loading store data…
        </div>
      )}

      {/* Dashboard overview */}
      {stats && resource === "dashboard" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#e8eaed] bg-white p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  7-day revenue
                </span>
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f0f9f1] text-[#0c831f]">
                  <IndianRupee size={16} />
                </span>
              </div>
              <strong className="block text-2xl sm:text-3xl font-bold tabular-nums text-slate-900">
                {money(Math.round(totalRevenue * 100))}
              </strong>
              <span className="block text-xs text-slate-500">
                Delivered simulated orders
              </span>
            </div>

            {stats.orderCounts.map((c) => (
              <div
                key={c.status}
                className="rounded-2xl border border-[#e8eaed] bg-white p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {c.status.replaceAll("_", " ")}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(c.status)}`}
                  >
                    Orders
                  </span>
                </div>
                <strong className="block text-2xl sm:text-3xl font-bold tabular-nums text-slate-900">
                  {c._count}
                </strong>
                <span className="block text-xs text-slate-500">
                  Current status count
                </span>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <section className="lg:col-span-8 rounded-2xl border border-[#e8eaed] bg-white p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 m-0">
                  Simulated delivered revenue
                </h2>
                <p className="text-xs text-slate-500 m-0 mt-0.5">
                  Last seven calendar days, India time. Delivered orders only.
                </p>
              </div>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={stats.revenue}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#eceef1"
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12, fill: "#6b7280" }}
                      axisLine={{ stroke: "#e5e7eb" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `₹${v}`}
                    />
                    <Tooltip
                      formatter={(value) => [
                        money(Number(value) * 100),
                        "Revenue",
                      ]}
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #e5e7eb",
                        boxShadow: "0 4px 16px rgba(17,24,39,0.08)",
                      }}
                    />
                    <Bar
                      dataKey="revenue"
                      fill="#0c831f"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={52}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="lg:col-span-4 rounded-2xl border border-[#e8eaed] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-700">
                    <AlertTriangle size={16} />
                  </span>
                  <h2 className="text-base font-bold text-slate-900 m-0">
                    Low stock
                  </h2>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-600">
                  {stats.lowStock.length}
                </span>
              </div>

              {stats.lowStock.length ? (
                <div className="divide-y divide-[#e8eaed]">
                  {stats.lowStock.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 truncate">
                          {v.product.name}
                        </div>
                        <div className="text-xs text-slate-500">{v.sku}</div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums shrink-0 ${
                          v.stock === 0
                            ? "bg-red-50 text-red-600"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {v.stock} {v.stock === 1 ? "pack" : "packs"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 m-0">
                  No packs at or below five in stock.
                </p>
              )}
            </section>
          </div>
        </div>
      )}

      {/* CRUD Views */}
      {loaded && resource !== "dashboard" && (
        <div className="space-y-5">
          {/* Edit / Create form card */}
          {form && (
            <section className="rounded-2xl border border-[#c6e9ca] bg-white p-5 sm:p-6 space-y-5 shadow-[0_6px_24px_rgba(12,131,31,0.06)]">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#e8eaed]">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 m-0">
                    {editing ? "Edit record" : "New record"}
                  </h2>
                  <p className="text-xs text-slate-500 m-0 mt-0.5">
                    Update fields below and save to apply immediately.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close form"
                  onClick={() => setForm(null)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-[#f4f5f7] hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              </div>

              {resource === "products" && (
                <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#f4f5f7] p-4">
                  <img
                    src={String(form.imagePath || "/products/fallback.svg")}
                    alt="Product preview"
                    className="h-16 w-16 rounded-xl object-cover bg-white border border-[#e8eaed] shrink-0"
                  />
                  <label className="flex-1 min-w-52 space-y-1.5 block">
                    <span className="text-xs font-semibold text-slate-700 block">
                      Optional product photo (JPEG, PNG or WebP, up to 2 MB)
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={busy}
                      className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-800 hover:file:bg-slate-100"
                      onChange={(e) => {
                        const image = e.target.files?.[0];
                        if (!image) return;
                        setBusy(true);
                        const body = new FormData();
                        body.append("image", image);
                        void fetch("/api/admin/images", {
                          method: "POST",
                          body,
                        })
                          .then(async (res) => {
                            const result = await res.json();
                            if (!res.ok) throw new Error(result.error.message);
                            setForm({
                              ...form,
                              imagePath: result.data.imagePath,
                            });
                          })
                          .catch((e) => setError(e.message))
                          .finally(() => setBusy(false));
                      }}
                    />
                  </label>
                </div>
              )}

              <form onSubmit={save} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  {Object.entries(form)
                    .filter(
                      ([key]) =>
                        !(
                          resource === "products" &&
                          ["slug", "ingredientKey", "imagePath"].includes(key)
                        ),
                    )
                    .map(([key, value]) => {
                      const labelText =
                        key === "categoryId"
                          ? "Category"
                          : (labels[key] ??
                            key[0].toUpperCase() + key.slice(1));
                      if (typeof value === "boolean") {
                        return (
                          <label
                            key={key}
                            className="flex items-center gap-3 rounded-xl bg-[#f4f5f7] px-3.5 py-2.5 cursor-pointer select-none"
                          >
                            <input
                              type="checkbox"
                              checked={value}
                              onChange={(e) =>
                                setForm({ ...form, [key]: e.target.checked })
                              }
                              className="h-4 w-4 rounded accent-[#0c831f]"
                            />
                            <span className="text-sm font-medium text-slate-800">
                              {labelText}
                            </span>
                          </label>
                        );
                      }
                      if (key === "categoryId" && categories.length > 0) {
                        return (
                          <label key={key} className="space-y-1.5 block">
                            <span className="text-xs font-semibold text-slate-700 block">
                              Category
                            </span>
                            <select
                              value={String(value ?? "")}
                              onChange={(e) =>
                                setForm({ ...form, [key]: e.target.value })
                              }
                              className="h-10 w-full rounded-xl bg-[#f4f5f7] border border-transparent px-3.5 text-sm text-slate-900 focus:bg-white focus:border-[#0c831f] outline-none transition-colors"
                            >
                              {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </label>
                        );
                      }
                      const isTextarea =
                        key === "instructions" ||
                        key === "description" ||
                        key === "ingredients";
                      return (
                        <label
                          key={key}
                          className={`space-y-1.5 block ${isTextarea ? "sm:col-span-2" : ""}`}
                        >
                          <span className="text-xs font-semibold text-slate-700 block">
                            {labelText}
                          </span>
                          {isTextarea ? (
                            <textarea
                              rows={key === "ingredients" ? 6 : 3}
                              value={String(value ?? "")}
                              onChange={(e) =>
                                setForm({ ...form, [key]: e.target.value })
                              }
                              className="w-full rounded-xl bg-[#f4f5f7] border border-transparent px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#0c831f] outline-none transition-colors"
                            />
                          ) : (
                            <input
                              required={key !== "salePaise"}
                              type={
                                typeof templates[resource][key] === "number" ||
                                key === "salePaise"
                                  ? "number"
                                  : "text"
                              }
                              value={String(value ?? "")}
                              onChange={(e) => {
                                const nextVal =
                                  key === "salePaise"
                                    ? e.target.value === ""
                                      ? null
                                      : Number(e.target.value)
                                    : typeof templates[resource][key] ===
                                        "number"
                                      ? Number(e.target.value)
                                      : e.target.value;
                                if (
                                  resource === "products" &&
                                  key === "name" &&
                                  !editing
                                ) {
                                  const autoSlug = String(nextVal)
                                    .toLowerCase()
                                    .replace(/[^a-z0-9]+/g, "-")
                                    .replace(/^-|-$/g, "");
                                  setForm({
                                    ...form,
                                    name: nextVal,
                                    slug: autoSlug,
                                    ingredientKey: autoSlug,
                                  });
                                } else {
                                  setForm({ ...form, [key]: nextVal });
                                }
                              }}
                              className="h-10 w-full rounded-xl bg-[#f4f5f7] border border-transparent px-3.5 text-sm text-slate-900 focus:bg-white focus:border-[#0c831f] outline-none transition-colors"
                            />
                          )}
                        </label>
                      );
                    })}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[#e8eaed]">
                  <button
                    className="button secondary h-9 px-4 text-xs"
                    type="button"
                    onClick={() => setForm(null)}
                  >
                    Cancel
                  </button>
                  <button className="button h-9 px-5 text-xs" disabled={busy}>
                    {busy ? "Saving…" : "Save record"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Admin Order Details Panel */}
          {resource === "orders" && selectedOrder && (() => {
            const o = selectedOrder;
            const addr = o.addressSnapshot as RecordData | undefined;
            const usr = o.user as { name?: string; email?: string } | undefined;
            const oLines = (o.lines as RecordData[]) ?? [];
            const oEvents = (o.events as RecordData[]) ?? [];
            const oStatus = String(o.status);
            return (
              <section className="rounded-2xl border border-[#c6e9ca] bg-white p-5 sm:p-6 space-y-5 shadow-[0_6px_24px_rgba(12,131,31,0.06)]">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#e8eaed]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-lg font-bold text-slate-900 m-0 break-all">
                        Order {String(o.id)}
                      </h2>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass(oStatus)}`}
                      >
                        {oStatus.replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 m-0">
                      Placed{" "}
                      {new Date(String(o.createdAt)).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}
                      {usr?.email ? ` · ${usr.name ?? "Customer"} (${usr.email})` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close order details"
                    onClick={() => setSelectedOrder(null)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-[#f4f5f7] hover:text-slate-700"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="grid gap-6 lg:grid-cols-12 items-start">
                  <div className="lg:col-span-7 space-y-4">
                    <h3 className="text-sm font-bold text-slate-900 m-0">
                      Items ({oLines.length})
                    </h3>
                    <div className="divide-y divide-[#e8eaed] rounded-xl border border-[#e8eaed]">
                      {oLines.map((l) => (
                        <div
                          key={String(l.id)}
                          className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                        >
                          <div className="min-w-0">
                            <strong className="block font-semibold text-slate-900 truncate">
                              {String(l.name)}
                            </strong>
                            <span className="text-xs text-slate-500">
                              {String(l.quantity)} × {String(l.packSize)}{" "}
                              {String(l.unit).toLowerCase()} at{" "}
                              {money(Number(l.unitPricePaise))}
                            </span>
                          </div>
                          <strong className="tabular-nums text-slate-900 shrink-0">
                            {money(Number(l.unitPricePaise) * Number(l.quantity))}
                          </strong>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1.5 text-sm rounded-xl bg-[#f9fafb] p-4">
                      <div className="flex justify-between text-slate-600">
                        <span>Subtotal</span>
                        <span className="tabular-nums">
                          {money(Number(o.subtotalPaise))}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>
                          Discount {o.couponCode ? `(${String(o.couponCode)})` : ""}
                        </span>
                        <span className="tabular-nums text-[#0c831f]">
                          −{money(Number(o.discountPaise))}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Delivery</span>
                        <span className="tabular-nums">
                          {money(Number(o.deliveryPaise))}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#e8eaed] text-base">
                        <strong className="font-bold text-slate-900">
                          Total
                        </strong>
                        <strong className="font-bold tabular-nums text-slate-900">
                          {money(Number(o.totalPaise))}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-5">
                    {addr && (
                      <div className="rounded-xl bg-[#f4f5f7] p-4 space-y-1.5 text-xs text-slate-600">
                        <div className="flex items-center gap-1.5 font-bold text-slate-900 text-sm">
                          <MapPin size={15} className="text-[#0c831f]" />
                          Delivery address
                        </div>
                        <p className="m-0 leading-relaxed">
                          <strong className="text-slate-900">
                            {String(addr.recipient ?? "")}
                          </strong>
                          <br />
                          {String(addr.street ?? "")}
                          <br />
                          {String(addr.city ?? "")}, {String(addr.state ?? "")}{" "}
                          {String(addr.pin ?? "")}
                          <br />
                          {String(addr.phone ?? "")}
                        </p>
                      </div>
                    )}

                    {oEvents.length > 0 && (
                      <div className="space-y-2.5">
                        <h3 className="text-sm font-bold text-slate-900 m-0">
                          Status timeline
                        </h3>
                        <div className="space-y-2">
                          {oEvents.map((ev) => (
                            <div
                              key={String(ev.id)}
                              className="flex items-start gap-2.5 text-xs"
                            >
                              <CheckCircle2
                                size={15}
                                className="text-[#0c831f] mt-0.5 shrink-0"
                              />
                              <div>
                                <strong className="text-slate-900">
                                  {String(ev.status).replaceAll("_", " ")}
                                </strong>
                                <span className="block text-slate-500">
                                  {new Date(String(ev.createdAt)).toLocaleString(
                                    "en-IN",
                                    { timeZone: "Asia/Kolkata" },
                                  )}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            );
          })()}

          {/* Table toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 h-10 w-full sm:w-80 px-3.5 rounded-xl bg-[#f4f5f7] border border-transparent focus-within:bg-white focus-within:border-[#0c831f] transition-colors">
              <Search size={15} className="text-slate-400 shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${resource}…`}
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
              />
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {filtered.length} of {records.length} shown
            </span>
          </div>

          {/* Data table */}
          <div className="overflow-x-auto rounded-2xl border border-[#e8eaed] bg-white">
            <table>
              <thead>
                <tr>
                  <th>Name / ID</th>
                  <th>Details</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const title = String(r.name ?? r.code ?? r.sku ?? r.id);
                  const subtitle = String(r.slug ?? r.id);
                  const isActive = r.active !== false;
                  return (
                    <tr
                      key={String(r.id)}
                      className="hover:bg-[#f9fafb] transition-colors"
                    >
                      <td>
                        <div className="flex items-center gap-3">
                          {resource === "products" && (
                            <img
                              src={String(
                                r.imagePath || "/products/fallback.svg",
                              )}
                              alt={title}
                              className="h-10 w-10 rounded-lg object-cover bg-[#f4f5f7] shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <strong className="block text-sm font-semibold text-slate-900 truncate">
                              {title}
                            </strong>
                            <span className="block text-xs text-slate-400 truncate max-w-xs">
                              {resource === "orders"
                                ? `${(r.user as { name?: string } | undefined)?.name ?? "Customer"} · ${((r.lines as RecordData[]) ?? []).length} items`
                                : subtitle}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="text-sm text-slate-600">
                        {resource === "orders"
                          ? money(Number(r.totalPaise))
                          : resource === "customers"
                            ? String(r.email)
                            : resource === "variants"
                              ? `${r.packSize} ${r.unit} · ${money(Number(r.pricePaise))} · ${r.stock} in stock`
                              : resource === "recipes"
                                ? `${r.baseServings} servings`
                                : String(r.categoryId ?? r.slug ?? "—")}
                      </td>

                      <td>
                        {resource === "orders" ? (
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass(String(r.status))}`}
                          >
                            {String(r.status).replaceAll("_", " ")}
                          </span>
                        ) : resource === "customers" ? (
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                            {String(r.role ?? "CUSTOMER")}
                          </span>
                        ) : (
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isActive
                                ? "bg-[#f0f9f1] text-[#0c831f]"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {isActive ? "Active" : "Inactive"}
                          </span>
                        )}
                      </td>

                      <td>
                        <div className="flex items-center justify-end gap-2">
                          {templates[resource] && (
                            <>
                              <button
                                type="button"
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#e8eaed] bg-white text-xs font-semibold text-slate-700 hover:bg-[#f4f5f7] transition-colors"
                                onClick={() => edit(r)}
                              >
                                <Pencil size={12} /> Edit
                              </button>
                              <button
                                type="button"
                                className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-red-200 bg-white text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                                disabled={busy}
                                onClick={() => {
                                  if (
                                    !window.confirm(
                                      resource === "recipes"
                                        ? "Delete this recipe?"
                                        : "Deactivate this record?",
                                    )
                                  )
                                    return;
                                  setBusy(true);
                                  void api(
                                    `admin/${resource}/${r.id}`,
                                    "DELETE",
                                  )
                                    .then(() => load())
                                    .catch((e) => setError(e.message))
                                    .finally(() => setBusy(false));
                                }}
                              >
                                <Trash2 size={12} />
                                {resource === "recipes"
                                  ? "Delete"
                                  : "Deactivate"}
                              </button>
                            </>
                          )}

                          {resource === "orders" && (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#e8eaed] bg-white text-xs font-semibold text-slate-700 hover:bg-[#f4f5f7] transition-colors"
                              onClick={() => setSelectedOrder(r)}
                            >
                              <Eye size={13} /> View
                            </button>
                          )}

                          {resource === "orders" &&
                            ["CONFIRMED", "PACKED", "SHIPPED"].includes(
                              String(r.status),
                            ) && (
                              <button
                                type="button"
                                className="button h-8 px-3 text-xs"
                                disabled={busy}
                                onClick={() => {
                                  setBusy(true);
                                  void api(`admin/orders/${r.id}`, "PATCH", {
                                    status: (
                                      {
                                        CONFIRMED: "PACKED",
                                        PACKED: "SHIPPED",
                                        SHIPPED: "DELIVERED",
                                      } as Record<string, string>
                                    )[String(r.status)],
                                  })
                                    .then(() => load())
                                    .catch((e) => setError(e.message))
                                    .finally(() => setBusy(false));
                                }}
                              >
                                Mark{" "}
                                {
                                  (
                                    {
                                      CONFIRMED: "packed",
                                      PACKED: "shipped",
                                      SHIPPED: "delivered",
                                    } as Record<string, string>
                                  )[String(r.status)]
                                }
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!filtered.length && (
              <p className="p-8 text-center text-sm text-slate-500 m-0">
                No matching records found.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
