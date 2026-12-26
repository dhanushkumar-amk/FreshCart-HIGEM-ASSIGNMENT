"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  ShoppingBasket,
  Search,
  UserRound,
  Heart,
  Leaf,
  Menu,
  ChefHat,
} from "lucide-react";
import { useState } from "react";
import { useStore } from "./store-provider";
export function Shell({ children }: { children: React.ReactNode }) {
  const store = useStore(),
    path = usePathname(),
    { data: session } = useSession();
  const [menu, setMenu] = useState(false);
  return (
    <>
      <div className="announcement">
        A little planning. A fresher week.{" "}
        <span>Fictional groceries, real practice.</span>
      </div>
      <header>
        <div className="container masthead">
          <Link href="/" className="brand">
            <ShoppingBasket size={24} strokeWidth={1.75} />
            <span>FreshCart</span>
          </Link>
          <form action="/shop" className="header-search">
            <Search size={19} />
            <input
              name="q"
              aria-label="Search groceries"
              placeholder="What’s on your shopping list?"
            />
            <button type="submit">Search</button>
          </form>
          <div className="header-actions">
            <Link
              href={session ? "/account" : "/login"}
              aria-label="Your account"
            >
              <UserRound />
              <span>{session ? "Account" : "Sign in"}</span>
            </Link>
            <Link href="/wishlist" aria-label="Wishlist">
              <Heart />
            </Link>
            <Link href="/cart" className="cart-link">
              <ShoppingBasket />
              <span>Cart</span>
              <b>{store.lines.reduce((s, l) => s + l.quantity, 0)}</b>
            </Link>
            <button
              className="menu-toggle"
              aria-label="Toggle navigation"
              onClick={() => setMenu(!menu)}
            >
              <Menu />
            </button>
          </div>
        </div>
        <nav
          className={`container nav ${menu ? "open" : ""}`}
          aria-label="Main navigation"
        >
          {[
            ["/shop", "Shop groceries"],
            ["/recipes", "Recipe to cart"],
            ["/cart", "Smart budget"],
            ["/orders", "My orders"],
          ].map(([href, label]) => (
            <Link
              onClick={() => setMenu(false)}
              className={path === href ? "selected" : ""}
              key={href}
              href={href}
            >
              {label}
            </Link>
          ))}
          <span className="nav-note">
            <Leaf size={15} /> Small plans. Good food.
          </span>
        </nav>
      </header>
      {store.demo && (
        <div className="setup-note">
          Catalogue preview — connect a database to enable accounts and orders.
        </div>
      )}
      <main>{children}</main>
      <footer>
        <div className="container footer-inner">
          <div>
            <Link href="/" className="brand">
              <ShoppingBasket />
              FreshCart
            </Link>
            <p>Good food starts with a little planning.</p>
          </div>
          <div>
            <Link href="/shop">Groceries</Link>
            <Link href="/recipes">Recipes</Link>
            <Link href="/account">Your account</Link>
            <Link href="/admin">Store admin</Link>
            {session && (
              <button
                onClick={() => {
                  void signOut({ callbackUrl: "/" });
                }}
              >
                Sign out
              </button>
            )}
          </div>
          <p>
            Student project. Fictional catalogue.
            <br />
            Dodo Payments — simulation only · No real money
          </p>
        </div>
      </footer>
      <Link href="/cart" className="mobile-cart">
        <ShoppingBasket size={20} /> View cart{" "}
        <span>{store.lines.reduce((s, l) => s + l.quantity, 0)} items</span>
      </Link>
    </>
  );
}
export function RecipeMark() {
  return <ChefHat size={22} />;
}
