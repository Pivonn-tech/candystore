"use client";

import { useCart } from "@/components/cart-provider";
import Link from "next/link";

export function SiteHeader() {
  const { itemCount } = useCart();

  return (
    <header className="site-header">
      <div className="shell nav-shell">
        <Link href="/" className="brand-mark">
          Candy Store
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link href="/">Shop</Link>
          <Link href="/checkout">Checkout</Link>
          <Link href="/admin">Admin</Link>
          <Link href="/checkout" className="cart-pill">
            Cart {itemCount}
          </Link>
        </nav>
      </div>
    </header>
  );
}
