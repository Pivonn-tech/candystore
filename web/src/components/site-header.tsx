"use client";

import { useCart } from "@/components/cart-provider";
import Link from "next/link";
import { useState } from "react";

export function SiteHeader() {
  const { itemCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="shell nav-shell">
        <Link href="/" className="brand-mark">
          🍬 Candy Store
        </Link>

        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          ☰
        </button>

        <nav
          className={`main-nav ${mobileMenuOpen ? "mobile-open" : ""}`}
          aria-label="Main navigation"
        >
          <Link href="/" onClick={() => setMobileMenuOpen(false)}>
            🏪 Shop
          </Link>
          <Link href="/checkout" onClick={() => setMobileMenuOpen(false)}>
            Checkout
          </Link>
          <Link
            href="/checkout"
            className="cart-pill"
            onClick={() => setMobileMenuOpen(false)}
          >
            🛒 Cart <span className="cart-count">{itemCount}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
