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
} from "recharts";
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
  imagePath: "Local artwork path",
  packSize: "Pack size",
  pricePaise: "List price (paise)",
  salePaise: "Sale price (paise, optional)",
  minSubtotalPaise: "Minimum subtotal (paise)",
  startsAt: "Starts at",
  endsAt: "Ends at",
  baseServings: "Base servings",
  ingredients: "Ingredients (JSON list)",
};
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
export function Admin({ resource = "dashboard" }: { resource?: string }) {
  const [records, setRecords] = useState<RecordData[]>([]),
    [stats, setStats] = useState<Stats | null>(null),
    [form, setForm] = useState<RecordData | null>(null),
    [editing, setEditing] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [loaded, setLoaded] = useState(false);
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
      })
      .catch((e) => setError(e.message));
    return () => {
      active = false;
    };
  }, [resource]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { ...form };
      if (typeof body.ingredients === "string")
        body.ingredients = JSON.parse(body.ingredients);
      await api(
        `admin/${resource}${editing ? `/${editing}` : ""}`,
        editing ? "PATCH" : "POST",
        body,
      );
      setForm(null);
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
  return (
    <div id="content" className="container page">
      <div className="page-heading">
        <div>
          <p className="muted">Store administration</p>
          <h1>
            {resource === "dashboard"
              ? "Store overview"
              : resource[0].toUpperCase() + resource.slice(1)}
          </h1>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            void load();
          }}
        >
          Refresh data
        </button>
      </div>
      <nav className="admin-tabs">
        {[
          "dashboard",
          "products",
          "variants",
          "categories",
          "orders",
          "customers",
          "recipes",
          "coupons",
        ].map((r) => (
          <Link
            className={resource === r ? "selected" : ""}
            key={r}
            href={r === "dashboard" ? "/admin" : `/admin/${r}`}
          >
            {r[0].toUpperCase() + r.slice(1)}
          </Link>
        ))}
      </nav>
      <p role="alert" className="field-error">
        {error}
      </p>
      {!loaded && !error && <p>Loading store data…</p>}
      {stats && resource === "dashboard" && (
        <>
          <div className="stats-row">
            {stats.orderCounts.map((c) => (
              <div key={c.status}>
                <span>{c.status.replaceAll("_", " ")}</span>
                <strong>{c._count}</strong>
              </div>
            ))}
          </div>
          <section className="panel">
            <h2>Simulated delivered revenue</h2>
            <p className="muted">
              Last seven calendar days, India time. Delivered orders only.
            </p>
            <div className="chart">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={stats.revenue}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => money(Number(value) * 100)} />
                  <Bar
                    dataKey="revenue"
                    fill="var(--green)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="panel">
            <h2>Low stock</h2>
            {stats.lowStock.length ? (
              stats.lowStock.map((v) => (
                <div className="summary-row" key={v.id}>
                  <span>
                    {v.product.name} ({v.sku})
                  </span>
                  <strong>{v.stock} packs</strong>
                </div>
              ))
            ) : (
              <p>No packs at or below five in stock.</p>
            )}
          </section>
        </>
      )}
      {loaded && resource !== "dashboard" && (
        <>
          {templates[resource] && (
            <button
              className="button"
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
              Create{" "}
              {({ categories: "category" } as Record<string, string>)[
                resource
              ] ?? resource.replace(/s$/, "")}
            </button>
          )}
          {form && (
            <section className="panel">
              <h2>{editing ? "Edit record" : "New record"}</h2>
              {resource === "products" && (
                <label>
                  Optional product photo (JPEG, PNG or WebP, up to 2 MB)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={busy}
                    onChange={(e) => {
                      const image = e.target.files?.[0];
                      if (!image) return;
                      setBusy(true);
                      const body = new FormData();
                      body.append("image", image);
                      void fetch("/api/admin/images", { method: "POST", body })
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
              )}
              <form className="form-grid" onSubmit={save}>
                {Object.entries(form).map(([key, value]) => (
                  <label key={key}>
                    {labels[key] ?? key[0].toUpperCase() + key.slice(1)}
                    {typeof value === "boolean" ? (
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) =>
                          setForm({ ...form, [key]: e.target.checked })
                        }
                      />
                    ) : key === "instructions" ||
                      key === "description" ||
                      key === "ingredients" ? (
                      <textarea
                        rows={key === "ingredients" ? 7 : 3}
                        value={String(value ?? "")}
                        onChange={(e) =>
                          setForm({ ...form, [key]: e.target.value })
                        }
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
                        onChange={(e) =>
                          setForm({
                            ...form,
                            [key]:
                              key === "salePaise"
                                ? e.target.value === ""
                                  ? null
                                  : Number(e.target.value)
                                : typeof templates[resource][key] === "number"
                                  ? Number(e.target.value)
                                  : e.target.value,
                          })
                        }
                      />
                    )}
                  </label>
                ))}
                <button className="button" disabled={busy}>
                  Save record
                </button>
                <button
                  className="button secondary"
                  type="button"
                  onClick={() => setForm(null)}
                >
                  Cancel
                </button>
              </form>
            </section>
          )}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name / ID</th>
                  <th>Details</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={String(r.id)}>
                    <td>
                      <strong>
                        {String(r.name ?? r.code ?? r.sku ?? r.id)}
                      </strong>
                      <small>{String(r.id)}</small>
                    </td>
                    <td>
                      {resource === "orders"
                        ? `${r.status} / ${money(Number(r.totalPaise))}`
                        : resource === "customers"
                          ? String(r.email)
                          : resource === "variants"
                            ? `${r.packSize} ${r.unit} / ${money(Number(r.pricePaise))} / ${r.stock} in stock`
                            : resource === "recipes"
                              ? `${r.baseServings} servings`
                              : r.active === false
                                ? "Inactive"
                                : String(r.slug ?? r.percent ?? "Active")}
                    </td>
                    <td>
                      <div className="actions">
                        {templates[resource] && (
                          <>
                            <button
                              className="button secondary"
                              onClick={() => edit(r)}
                            >
                              Edit
                            </button>
                            <button
                              className="text-link"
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
                                void api(`admin/${resource}/${r.id}`, "DELETE")
                                  .then(() => load())
                                  .catch((e) => setError(e.message))
                                  .finally(() => setBusy(false));
                              }}
                            >
                              {resource === "recipes" ? "Delete" : "Deactivate"}
                            </button>
                          </>
                        )}
                        {resource === "orders" &&
                          ["CONFIRMED", "PACKED", "SHIPPED"].includes(
                            String(r.status),
                          ) && (
                            <button
                              className="button secondary"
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
                ))}
              </tbody>
            </table>
            {!records.length && <p>No records yet.</p>}
          </div>
        </>
      )}
    </div>
  );
}
