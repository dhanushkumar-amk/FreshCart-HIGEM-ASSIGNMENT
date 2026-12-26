"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useStore } from "./store-provider";
import { ProductCard } from "./shop";
import type { Product } from "@/lib/domain";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Alert, AlertDescription } from "./ui/alert";
import {
  MapPin,
  User,
  ShoppingBag,
  Heart,
  Wallet,
  ShieldCheck,
  Pencil,
  Trash2,
  LogOut,
  ArrowRight,
  Check,
} from "lucide-react";

export type Address = {
  id: string;
  recipient: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pin: string;
};
const emptyAddress = {
  recipient: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  pin: "",
};
export function LoginRequired() {
  return (
    <div className="container py-16 flex justify-center">
      <Card className="w-full max-w-md text-center border-border bg-white shadow-xs">
        <CardHeader className="space-y-2">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 grid place-items-center mx-auto mb-1">
            <User size={20} />
          </div>
          <CardTitle className="text-xl">Sign in to your account</CardTitle>
          <CardDescription>
            Save delivery addresses, manage your wishlist, and track orders.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link className="button w-full" href="/login">
            Sign in <ArrowRight size={16} />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

const fieldMeta: Record<
  keyof typeof emptyAddress,
  { label: string; placeholder: string }
> = {
  recipient: { label: "Recipient", placeholder: "Demo Resident" },
  phone: { label: "Mobile number", placeholder: "9000000000" },
  street: {
    label: "Street address",
    placeholder: "123 Fictional College Road",
  },
  city: { label: "City", placeholder: "Chennai" },
  state: { label: "State", placeholder: "Tamil Nadu" },
  pin: { label: "PIN code", placeholder: "600001" },
};

export function AddressBook({
  onSelect,
}: {
  onSelect?: (id: string, address: Address) => void;
}) {
  const [addresses, setAddresses] = useState<Address[]>([]),
    [form, setForm] = useState(emptyAddress),
    [editing, setEditing] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function load() {
    try {
      setAddresses(await api<Address[]>("addresses"));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => {
    void api<Address[]>("addresses")
      .then(setAddresses)
      .catch((e) => setError(e.message));
  }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await api<Address>(
        editing ? `addresses/${editing}` : "addresses",
        editing ? "PATCH" : "POST",
        form,
      );
      setForm(emptyAddress);
      setEditing("");
      await load();
      onSelect?.(result.id, result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card className="border-border bg-white shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 grid place-items-center">
              <MapPin size={18} />
            </div>
            <div>
              <CardTitle className="text-lg">Delivery addresses</CardTitle>
              <CardDescription>
                Use fictional Indian delivery details for this demo.
              </CardDescription>
            </div>
          </div>
          {addresses.length > 0 && (
            <Badge variant="secondary" className="tabular-nums">
              {addresses.length} saved
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {addresses.length > 0 && (
          <div className="grid gap-3">
            {addresses.map((a) => (
              <div
                key={a.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="font-semibold text-sm text-slate-900">
                    {a.recipient}
                  </div>
                  <p className="text-sm text-slate-600 m-0 leading-relaxed">
                    {a.street}, {a.city}, {a.state} {a.pin}
                  </p>
                  <div className="text-xs font-medium text-slate-500 tabular-nums">
                    {a.phone}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {onSelect && (
                    <Button
                      variant="outline"
                      onClick={() => onSelect(a.id, a)}
                      className="h-9 px-3 text-xs"
                    >
                      <Check size={14} /> Use address
                    </Button>
                  )}
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                    onClick={() => {
                      setEditing(a.id);
                      setForm({
                        recipient: a.recipient,
                        phone: a.phone,
                        street: a.street,
                        city: a.city,
                        state: a.state,
                        pin: a.pin,
                      });
                    }}
                  >
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    onClick={() => {
                      if (window.confirm("Delete this saved address?"))
                        void api(`addresses/${a.id}`, "DELETE")
                          .then(() => load())
                          .catch((e) => setError(e.message));
                    }}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Separator />

        <div className="space-y-4">
          <h3 className="text-base font-semibold text-slate-900 m-0">
            {editing ? "Edit address" : "Add an address"}
          </h3>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            {(Object.keys(emptyAddress) as (keyof typeof emptyAddress)[]).map(
              (key) => (
                <div key={key} className="space-y-1.5">
                  <Label htmlFor={`addr-${key}`}>{fieldMeta[key].label}</Label>
                  <Input
                    id={`addr-${key}`}
                    required
                    name={key}
                    placeholder={fieldMeta[key].placeholder}
                    value={form[key]}
                    maxLength={key === "phone" ? 10 : key === "pin" ? 6 : 200}
                    pattern={
                      key === "phone"
                        ? "[6-9][0-9]{9}"
                        : key === "pin"
                          ? "[1-9][0-9]{5}"
                          : undefined
                    }
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                </div>
              ),
            )}
            <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
              <Button disabled={busy}>
                {busy ? "Saving…" : editing ? "Save changes" : "Add address"}
              </Button>
              {editing && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditing("");
                    setForm(emptyAddress);
                  }}
                >
                  Cancel edit
                </Button>
              )}
            </div>
          </form>
          {error ? (
            <Alert variant="destructive" role="alert" className="py-2.5">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : (
            <p role="alert" className="sr-only" />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
export function Account() {
  const { status } = useSession(),
    s = useStore();
  const notify = s.notify;
  const [name, setName] = useState(""),
    [role, setRole] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (status === "authenticated")
      void api<{ name: string; role: string }>("me")
        .then((me) => {
          setName(me.name);
          setRole(me.role);
        })
        .catch((e) => notify(e.message));
  }, [status, notify]);
  if (status === "loading")
    return <div className="container page">Loading account…</div>;
  if (status !== "authenticated") return <LoginRequired />;
  return (
    <div id="content" className="container py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 m-0">
            Your account
          </h1>
          <p className="text-sm text-slate-500 mt-1 mb-0">
            Manage your profile, delivery addresses, and saved shortcuts.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            void signOut({ callbackUrl: "/" });
          }}
        >
          <LogOut size={15} /> Sign out
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8">
          <AddressBook />
        </div>
        <aside className="lg:col-span-4 space-y-6">
          <Card className="border-border bg-white shadow-xs">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 grid place-items-center">
                  <User size={18} />
                </div>
                <div>
                  <CardTitle className="text-lg">Profile</CardTitle>
                  <CardDescription>Display name for orders</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  setBusy(true);
                  void api("me", "PATCH", { name })
                    .then(() => s.notify("Profile updated"))
                    .catch((e) => s.notify(e.message))
                    .finally(() => setBusy(false));
                }}
              >
                <div className="space-y-1.5">
                  <Label htmlFor="profile-name">Your name</Label>
                  <Input
                    id="profile-name"
                    value={name}
                    minLength={2}
                    maxLength={100}
                    required
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <Button disabled={busy} className="w-full">
                  {busy ? "Saving…" : "Save profile"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-border bg-white shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick links</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Link
                href="/orders"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <ShoppingBag size={16} className="text-emerald-600" /> Order history
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </Link>
              <Link
                href="/wishlist"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Heart size={16} className="text-rose-500" /> Your wishlist
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </Link>
              <Link
                href="/cart"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Wallet size={16} className="text-orange-600" /> Manage your budget
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </Link>
              {role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100/70 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <ShieldCheck size={16} /> Store administration
                  </span>
                  <ArrowRight size={15} />
                </Link>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
export function Wishlist() {
  const { status } = useSession(),
    s = useStore();
  const [items, setItems] = useState<{ product: Product }[]>([]),
    [error, setError] = useState("");
  useEffect(() => {
    if (status === "authenticated")
      void api<{ product: Product }[]>("wishlist")
        .then(setItems)
        .catch((e) => setError(e.message));
  }, [status]);
  if (status === "unauthenticated") return <LoginRequired />;
  return (
    <div id="content" className="container page">
      <h1>Your wishlist</h1>
      <p role="alert">{error}</p>
      {!items.length ? (
        <div className="empty">
          <h2>Keep your favourites close</h2>
          <p>Save groceries using the heart on a product.</p>
          <Link className="button" href="/shop">
            Browse groceries
          </Link>
        </div>
      ) : (
        <div className="product-grid">
          {items.map(({ product }) => (
            <div key={product.id}>
              <ProductCard product={product} />
              <button
                className="text-link"
                onClick={() => {
                  void api(`wishlist/${product.id}`, "DELETE")
                    .then(() =>
                      setItems(
                        items.filter((i) => i.product.id !== product.id),
                      ),
                    )
                    .catch((e) => s.notify(e.message));
                }}
              >
                Remove from wishlist
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
