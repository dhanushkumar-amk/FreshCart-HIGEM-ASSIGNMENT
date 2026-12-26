"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  ShoppingBasket,
  Search,
  UserRound,
  Heart,
  Menu,
  X,
  ShoppingCart,
} from "lucide-react";
import { useState } from "react";
import { useStore } from "./store-provider";
import { money } from "@/lib/utils";
import { totals } from "@/lib/domain";

const navItems = [
  ["/shop", "Shop groceries"],
  ["/recipes", "Recipe to cart"],
  ["/cart", "Smart budget"],
  ["/orders", "My orders"],
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const store = useStore(),
    path = usePathname(),
    { data: session } = useSession();
  const [menu, setMenu] = useState(false);

  const count = store.lines.reduce((s, l) => s + l.quantity, 0);
  const packs = store.products.flatMap((p) => p.variants);
  const quote = totals(store.lines, packs, store.coupon);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-border">
        <div className="container flex items-center gap-2 sm:gap-4 lg:gap-8 h-16">
          <Link
            href="/"
            className="inline-flex items-center gap-2 shrink-0 text-lg sm:text-xl font-bold tracking-tight text-slate-900"
          >
            <span className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-xl bg-[#0c831f] text-white">
              <ShoppingBasket size={19} strokeWidth={2} />
            </span>
            <span>
              Fresh<span className="text-[#0c831f]">Cart</span>
            </span>
          </Link>

          <form
            action="/shop"
            className="hidden sm:flex flex-1 max-w-xl items-center gap-2.5 h-10 px-3.5 rounded-xl bg-[#f4f5f7] border border-transparent focus-within:bg-white focus-within:border-[#0c831f] transition-colors"
          >
            <Search size={16} className="text-slate-400 shrink-0" />
            <input
              name="q"
              aria-label="Search groceries"
              placeholder="Search for rice, milk, tomato, bread…"
              className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
            />
          </form>

          <div className="ml-auto flex items-center gap-1 sm:gap-2.5 shrink-0">
            <Link
              href={session ? "/account" : "/login"}
              aria-label="Your account"
              className="inline-flex items-center justify-center gap-2 h-9 w-9 md:w-auto md:px-3 sm:h-10 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#f4f5f7] transition-colors"
            >
              <UserRound size={18} />
              <span className="hidden md:inline">
                {session ? "Account" : "Sign in"}
              </span>
            </Link>
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-xl text-slate-700 hover:bg-[#f4f5f7] transition-colors"
            >
              <Heart size={18} />
            </Link>
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 sm:gap-2 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl bg-[#0c831f] hover:bg-[#0a6c19] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ShoppingCart size={16} />
              <span className="hidden sm:inline">Cart</span>
              <span className="grid min-w-5 h-5 px-1.5 place-items-center rounded-full bg-white/20 text-xs font-bold tabular-nums">
                {count}
              </span>
            </Link>
            <button
              type="button"
              className="grid md:hidden h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-xl text-slate-700 hover:bg-[#f4f5f7]"
              aria-label="Toggle navigation"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Clean single-row nav */}
        <div className="hidden md:block border-t border-border/70">
          <nav
            aria-label="Main navigation"
            className="container flex items-center gap-1 h-11"
          >
            {navItems.map(([href, label]) => {
              const active = path.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "bg-[#f0f9f1] text-[#0c831f] font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-[#f4f5f7]"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
            <span className="ml-auto text-xs text-slate-400 whitespace-nowrap">
              Free delivery over ₹499 · Simulation only
            </span>
          </nav>
        </div>

        {/* Mobile menu & search */}
        {menu && (
          <div className="md:hidden border-t border-border bg-white px-4 py-3 space-y-3">
            <form
              action="/shop"
              className="flex items-center gap-2 h-10 px-3 rounded-xl bg-[#f4f5f7]"
            >
              <Search size={16} className="text-slate-400" />
              <input
                name="q"
                aria-label="Search groceries mobile"
                placeholder="Search groceries…"
                className="flex-1 bg-transparent text-sm outline-none"
              />
            </form>
            <nav
              aria-label="Mobile navigation"
              className="grid gap-1"
            >
              {navItems.map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenu(false)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium ${
                    path.startsWith(href)
                      ? "bg-[#f0f9f1] text-[#0c831f]"
                      : "text-slate-700 hover:bg-[#f4f5f7]"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      {store.demo && (
        <div className="setup-note">
          Catalogue preview — connect a database to enable accounts and orders.
        </div>
      )}

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-[#f9fafb] mt-16">
        <div className="container py-10 grid gap-8 sm:grid-cols-3 items-start">
          <div className="space-y-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-lg font-bold text-slate-900"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#0c831f] text-white">
                <ShoppingBasket size={17} />
              </span>
              Fresh<span className="text-[#0c831f]">Cart</span>
            </Link>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              Plan meals, shop exact-pack groceries, and compare budget-saving
              swaps in one clean basket.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
            <Link href="/shop" className="hover:text-[#0c831f]">
              Groceries
            </Link>
            <Link href="/recipes" className="hover:text-[#0c831f]">
              Recipes
            </Link>
            <Link href="/account" className="hover:text-[#0c831f]">
              Account
            </Link>
            <Link href="/admin" className="hover:text-[#0c831f]">
              Admin
            </Link>
            {session && (
              <button
                type="button"
                className="hover:text-red-600 font-medium"
                onClick={() => {
                  void signOut({ callbackUrl: "/" });
                }}
              >
                Sign out
              </button>
            )}
          </div>

          <div className="text-xs text-slate-500 sm:text-right space-y-1">
            <p className="font-medium text-slate-700">
              Dodo Payments — simulation only · No real money
            </p>
            <p>Student project · Fictional catalogue &amp; orders</p>
          </div>
        </div>
      </footer>

      {count > 0 && (
        <Link href="/cart" className="mobile-cart no-print">
          <ShoppingCart size={18} />
          <span>
            {count} {count === 1 ? "item" : "items"} · {money(quote.totalPaise)}
          </span>
          <span>View cart →</span>
        </Link>
      )}
    </div>
  );
}
