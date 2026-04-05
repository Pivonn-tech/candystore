"use client";

import { useCart } from "@/components/cart-provider";
import { APP_CONFIG } from "@/lib/app-config";
import { formatCurrency } from "@/lib/currency";
import { FormEvent, useState } from "react";

type OrderStatus = "idle" | "submitted";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [status, setStatus] = useState<OrderStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (!items.length) {
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const payload = {
      fullName: String(formData.get("fullName") || ""),
      phone: String(formData.get("phone") || ""),
      deliveryMethod: String(formData.get("deliveryMethod") || "delivery"),
      address: String(formData.get("address") || ""),
      paymentMethod: String(formData.get("paymentMethod") || "cash"),
      notes: String(formData.get("notes") || ""),
      items: items.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      })),
    };

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
      setErrorMessage(result.error || "Unable to submit your order. Try again.");
      setIsSubmitting(false);
      return;
    }

    setStatus("submitted");
    clearCart();
    setIsSubmitting(false);
  };

  return (
    <main className="shell page-shell">
      <section className="page-heading">
        <p className="eyebrow">Checkout</p>
        <h1>Complete your order</h1>
        <p>
          Payment methods active now: cash on delivery or pickup, and
          {" "}
          {APP_CONFIG.mobileMoneyProvider}.
        </p>
      </section>

      {status === "submitted" ? (
        <section className="card notice-card">
          <h2>Order received</h2>
          <p>
            Thank you. Your order was submitted successfully. We will contact
            you soon for delivery or pickup confirmation.
          </p>
        </section>
      ) : (
        <div className="checkout-grid">
          <form className="card checkout-form" onSubmit={handleSubmit}>
            <label>
              Full name
              <input type="text" name="fullName" required />
            </label>
            <label>
              Phone number
              <input type="tel" name="phone" required />
            </label>
            <label>
              Delivery method
              <select name="deliveryMethod" defaultValue="delivery" required>
                <option value="delivery">Delivery</option>
                <option value="pickup">Pickup</option>
              </select>
            </label>
            <label>
              Address (for delivery)
              <input type="text" name="address" placeholder="Street and area" />
            </label>
            <label>
              Payment method
              <select name="paymentMethod" defaultValue="cash" required>
                <option value="cash">Cash on delivery/pickup</option>
                <option value="mobile_money">{APP_CONFIG.mobileMoneyProvider}</option>
              </select>
            </label>
            <label>
              Order notes
              <textarea name="notes" rows={4} placeholder="Any request for your order" />
            </label>
            {errorMessage ? <p className="form-error">{errorMessage}</p> : null}
            <button
              type="submit"
              className="primary-btn"
              disabled={!items.length || isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Place order"}
            </button>
          </form>

          <aside className="card order-summary">
            <h2>Your order</h2>
            {items.length === 0 ? (
              <p>Your cart is empty. Add products from the shop page.</p>
            ) : (
              <ul>
                {items.map((item) => (
                  <li key={item.product.id}>
                    <span>
                      {item.product.name} x {item.quantity}
                    </span>
                    <strong>{formatCurrency(item.product.price * item.quantity)}</strong>
                  </li>
                ))}
              </ul>
            )}
            <div className="total-row">
              <span>Subtotal</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
