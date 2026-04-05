"use client";

import { useCart } from "@/components/cart-provider";
import { APP_CONFIG } from "@/lib/app-config";
import { formatCurrency } from "@/lib/currency";
import { products } from "@/lib/products";
import Image from "next/image";

export default function Home() {
  const { addItem } = useCart();

  return (
    <main>
      <section className="hero-section shell">
        <p className="eyebrow">Fresh Candy Delivery and Pickup</p>
        <h1>Your candy store app is live and ready for orders.</h1>
        <p>
          Place orders in minutes, pay by cash or {APP_CONFIG.mobileMoneyProvider},
          and let our team handle fast and friendly service.
        </p>
      </section>

      <section className="shell products-section">
        <div className="section-head">
          <h2>Featured products</h2>
          <p>Start with your first four products and grow as your menu expands.</p>
        </div>
        <div className="product-grid">
          {products.map((product) => (
            <article key={product.id} className="product-card">
              <div className="product-image-wrap">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
              <div className="product-content">
                <p className="category-tag">{product.category}</p>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <div className="product-row">
                  <strong>{formatCurrency(product.price)}</strong>
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => addItem(product)}
                  >
                    Add to cart
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
