"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { Toaster, toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SessionProvider, useSession } from "next-auth/react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import {
  totals,
  recipePreview,
  type Product,
  type Recipe,
  type Line,
  type Coupon,
} from "@/lib/domain";
import { demoCoupon } from "@/lib/fixtures";
type CartResponse = {
  lines: Line[];
  version: number;
  coupon: Coupon | null;
  notices?: string[];
};
type Local = {
  lines: Line[];
  budget: number;
  coupon: string;
  set: (patch: Partial<Pick<Local, "lines" | "budget" | "coupon">>) => void;
};
export const useGuest = create<Local>()(
  persist(
    (set) => ({ lines: [], budget: 0, coupon: "", set: (patch) => set(patch) }),
    { name: "freshcart-guest-v1", skipHydration: true },
  ),
);
type Store = {
  products: Product[];
  recipes: Recipe[];
  categories: { id: string; slug: string; name: string }[];
  demo: boolean;
  lines: Line[];
  version: number;
  coupon: Coupon | null;
  budget: number;
  busy: boolean;
  message: string;
  notify: (s: string) => void;
  change: (id: string, quantity: number) => Promise<void>;
  add: (id: string) => Promise<void>;
  addRecipe: (
    recipe: Recipe,
    servings: number,
    omittedIds: string[],
  ) => Promise<void>;
  swap: (from: string, to: string, quantity: number) => Promise<void>;
  setCoupon: (code: string) => Promise<void>;
  setBudget: (amount: number) => Promise<void>;
  refresh: () => Promise<void>;
};
const Context = createContext<Store | null>(null);
export const useStore = () => useContext(Context)!;
export function Providers({
  children,
  ...data
}: {
  children: ReactNode;
  products: Product[];
  recipes: Recipe[];
  categories: Store["categories"];
  demo: boolean;
}) {
  return (
    <SessionProvider>
      <StoreProvider {...data}>{children}</StoreProvider>
    </SessionProvider>
  );
}
function StoreProvider({
  children,
  ...data
}: {
  children: ReactNode;
  products: Product[];
  recipes: Recipe[];
  categories: Store["categories"];
  demo: boolean;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const lock = useRef(false);
  const guest = useGuest();
  const [account, setAccount] = useState<CartResponse | null>(null),
    [budget, setBudgetValue] = useState(0),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const notify = useCallback((msg: string) => {
    setMessage(msg);
    if (msg) toast(msg);
  }, []);
  const authenticated = status === "authenticated";
  useEffect(() => {
    void useGuest.persist.rehydrate();
  }, []);
  const refresh = useCallback(async () => {
    if (authenticated) {
      const [cart, me] = await Promise.all([
        api<CartResponse>("cart"),
        api<{ budgetPaise: number | null }>("me"),
      ]);
      setAccount(cart);
      setBudgetValue(me.budgetPaise ?? 0);
      router.refresh();
    }
  }, [authenticated, router]);
  useEffect(() => {
    let active = true;
    if (status === "authenticated") {
      void (async () => {
        try {
          let cart = await api<CartResponse>("cart");
          if (!active) return;
          const pending = useGuest.getState().lines;
          if (pending.length) {
            cart = await api<CartResponse>("cart/merge", "POST", {
              version: cart.version,
              lines: pending,
            });
            useGuest.getState().set({ lines: [], coupon: "" });
            notify(
              cart.notices?.join(" ") || "Guest cart merged with your account.",
            );
          }
          if (active) {
            setAccount(cart);
            const me = await api<{ budgetPaise: number | null }>("me");
            setBudgetValue(me.budgetPaise ?? 0);
          }
        } catch (e) {
          if (active) notify((e as Error).message);
        }
      })();
    } else if (status === "unauthenticated")
      queueMicrotask(() => {
        if (active) {
          setAccount(null);
          setBudgetValue(0);
        }
      });
    return () => {
      active = false;
    };
  }, [status, session?.user?.id, notify]);
  const lines = authenticated ? (account?.lines ?? []) : guest.lines;
  const coupon = authenticated
    ? (account?.coupon ?? null)
    : guest.coupon === "SAVE10"
      ? demoCoupon
      : null;
  async function run(work: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await work();
      if (authenticated) router.refresh();
    } catch (e) {
      notify((e as Error).message);
      if (authenticated) await refresh().catch(() => {});
      throw e;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const change = async (id: string, quantity: number) =>
    run(async () => {
      if (authenticated) {
        setAccount(
          await api<CartResponse>(`cart/lines/${id}`, "PUT", {
            quantity,
            version: account?.version ?? 0,
          }),
        );
      } else {
        const p = data.products
          .flatMap((p) => p.variants)
          .find((p) => p.id === id);
        if (!p || quantity > p.stock || !p.active)
          throw new Error("Not enough stock available");
        guest.set({
          lines: guest.lines
            .filter((l) => l.variantId !== id)
            .concat(quantity ? [{ variantId: id, quantity }] : []),
        });
      }
      notify(quantity ? "Cart updated" : "Item removed");
    });
  const addRecipe = async (
    recipe: Recipe,
    servings: number,
    omittedIds: string[],
  ) =>
    run(async () => {
      if (authenticated)
        setAccount(
          await api<CartResponse>("cart/recipe", "POST", {
            slug: recipe.slug,
            servings,
            omittedIds,
            version: account?.version ?? 0,
          }),
        );
      else {
        const preview = recipePreview(
          recipe,
          servings,
          omittedIds,
          data.products,
          lines,
        );
        if (preview.some((p) => !p.choice))
          throw new Error("Omit unavailable ingredients before adding");
        const merged = [...lines];
        for (const row of preview) {
          const c = row.choice!;
          const index = merged.findIndex((l) => l.variantId === c.pack.id);
          if (index < 0)
            merged.push({ variantId: c.pack.id, quantity: c.quantity });
          else
            merged[index] = {
              ...merged[index],
              quantity: merged[index].quantity + c.quantity,
            };
        }
        guest.set({ lines: merged });
      }
      notify("Recipe ingredients added to your cart");
    });
  const swap = async (from: string, to: string, quantity: number) =>
    run(async () => {
      if (authenticated)
        setAccount(
          await api<CartResponse>("cart/swap", "POST", {
            from,
            to,
            version: account?.version ?? 0,
          }),
        );
      else
        guest.set({
          lines: lines
            .filter((l) => l.variantId !== from && l.variantId !== to)
            .concat({
              variantId: to,
              quantity:
                quantity +
                (lines.find((l) => l.variantId === to)?.quantity ?? 0),
            }),
        });
      notify("Swap applied. Your totals have been recalculated.");
    });
  const setCoupon = async (code: string) =>
    run(async () => {
      if (authenticated)
        setAccount(
          await api<CartResponse>("cart/coupon", "PUT", {
            version: account?.version ?? 0,
            code,
          }),
        );
      else {
        if (
          code &&
          (code !== "SAVE10" ||
            !totals(
              lines,
              data.products.flatMap((p) => p.variants),
              demoCoupon,
            ).discountPaise)
        )
          throw new Error("Use SAVE10 with a subtotal of at least ₹300");
        guest.set({ coupon: code });
      }
      notify(code ? "Coupon applied" : "Coupon removed");
    });
  const setBudget = async (amount: number) =>
    run(async () => {
      if (authenticated) {
        await api("me", "PATCH", { budgetPaise: amount || null });
        setBudgetValue(amount);
      } else guest.set({ budget: amount });
      notify("Budget saved");
    });
  return (
    <Context.Provider
      value={{
        ...data,
        lines,
        coupon,
        version: account?.version ?? 0,
        budget: authenticated ? budget : guest.budget,
        busy,
        message,
        notify,
        change,
        add: (id) =>
          change(
            id,
            (lines.find((l) => l.variantId === id)?.quantity ?? 0) + 1,
          ),
        addRecipe,
        swap,
        setCoupon,
        setBudget,
        refresh,
      }}
    >
      {children}
      <Toaster position="top-right" richColors closeButton />
      <div role="status" aria-live="polite" className="sr-only">
        {message}
      </div>
    </Context.Provider>
  );
}
