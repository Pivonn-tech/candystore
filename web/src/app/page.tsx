"use client";

import { useCart } from "@/components/cart-provider";
import { QuantityControl } from "@/components/quantity-control";
import { APP_CONFIG } from "@/lib/app-config";
import { formatCurrency } from "@/lib/currency";
import { products } from "@/lib/products";
import Image from "next/image";
import { useState, useMemo } from "react";

export default function Home() {
  const { addItem } = useCart();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  // Get unique categories
  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category))],
    [],
  );

  // Filter products based on search and category
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        !selectedCategory || product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  const handleAddToCart = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    const quantity = quantities[productId] || 1;

    if (product) {
      addItem(product, quantity);
      setQuantities((prev) => ({ ...prev, [productId]: 1 }));
    }
  };

  const handleQuantityChange = (productId: string, quantity: number) => {
    setQuantities((prev) => ({ ...prev, [productId]: quantity }));
  };

  return (
    <main>
      <section className="hero-section shell">
        <p className="eyebrow">✨ Fresh Candy Delivery and Pickup</p>
        <h1>Your favorite candy store, now online</h1>
        <p>
          Browse our delicious selection, place orders in minutes, pay by cash
          or {APP_CONFIG.mobileMoneyProvider}, and enjoy fast delivery or
          pickup.
        </p>
      </section>

      <section className="shell products-section">
        <div className="section-head">
          <div>
            <h2>Featured products</h2>
            <p>
              {filteredProducts.length} of {products.length} products
            </p>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="filter-bar">
          <input
            type="text"
            placeholder="Search candies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
            aria-label="Search products"
          />
          <button
            className={`filter-btn ${!selectedCategory ? "active" : ""}`}
            onClick={() => setSelectedCategory(null)}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category}
              className={`filter-btn ${selectedCategory === category ? "active" : ""}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article key={product.id} className="product-card">
                {product.badge && (
                  <span className="product-badge">
                    {product.badge.toUpperCase()}
                  </span>
                )}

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

                  {/* Rating */}
                  {product.rating && (
                    <div className="product-rating">
                      <span>
                        {"⭐".repeat(Math.floor(product.rating))}
                        {product.rating % 1 > 0 ? "✨" : ""}
                      </span>
                      <span>
                        {product.rating} ({product.reviews} reviews)
                      </span>
                    </div>
                  )}

                  {/* Stock Indicator */}
                  {product.stock !== undefined && (
                    <div
                      className={`stock-indicator ${
                        product.stock > 10
                          ? "in-stock"
                          : product.stock > 0
                            ? "low-stock"
                            : "out-of-stock"
                      }`}
                    >
                      {product.stock > 0
                        ? `${product.stock} in stock`
                        : "Out of stock"}
                    </div>
                  )}

                  <div className="product-row">
                    <span className="product-price">
                      {formatCurrency(product.price)}
                    </span>
                  </div>

                  {/* Quantity Control */}
                  <QuantityControl
                    quantity={quantities[product.id] || 1}
                    onQuantityChange={(qty) =>
                      handleQuantityChange(product.id, qty)
                    }
                  />

                  {/* Add to Cart Button */}
                  <button
                    type="button"
                    className="add-to-cart-btn"
                    onClick={() => handleAddToCart(product.id)}
                    disabled={product.stock === 0}
                  >
                    🛒 Add to cart
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "2rem" }}>
            <p>No candies found matching your search.</p>
            <button
              className="filter-btn"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory(null);
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
