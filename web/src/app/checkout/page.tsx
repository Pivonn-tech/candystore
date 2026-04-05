"use client";

import { useCart } from "@/components/cart-provider";
import { APP_CONFIG } from "@/lib/app-config";
import { formatCurrency } from "@/lib/currency";
import { FormEvent, useState } from "react";

type OrderStatus = "idle" | "submitted" | "error";

interface FormErrors {
  fullName?: string;
  phone?: string;
  address?: string;
  deliveryMethod?: string;
  paymentMethod?: string;
}

/**
 * Validate form data on client side
 */
function validateCheckoutForm(formData: Record<string, string>): FormErrors {
  const errors: FormErrors = {};

  if (!formData.fullName || formData.fullName.length < 2) {
    errors.fullName = "Name must be at least 2 characters";
  }

  if (!formData.phone || formData.phone.length < 5) {
    errors.phone = "Phone number must be at least 5 characters";
  }

  if (formData.deliveryMethod === "delivery" && !formData.address) {
    errors.address = "Address is required for delivery";
  }

  if (formData.address && formData.address.length < 5) {
    errors.address = "Address must be at least 5 characters";
  }

  return errors;
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [status, setStatus] = useState<OrderStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState("delivery");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setFormErrors({});

    if (!items.length) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const formDataObj = Object.fromEntries(formData) as Record<string, string>;

    // Validate form on client side
    const errors = validateCheckoutForm(formDataObj);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);

    const payload = {
      fullName: formDataObj.fullName || "",
      phone: formDataObj.phone || "",
      deliveryMethod: formDataObj.deliveryMethod || "delivery",
      address: formDataObj.address || "",
      paymentMethod: formDataObj.paymentMethod || "cash",
      notes: formDataObj.notes || "",
      items: items.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      })),
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setErrorMessage(
          result.error || "Unable to submit your order. Try again.",
        );
        setStatus("error");
        setIsSubmitting(false);
        return;
      }

      setStatus("submitted");
      clearCart();
      setIsSubmitting(false);
    } catch (error) {
      console.error("Checkout error:", error);
      setErrorMessage("A network error occurred. Please try again.");
      setStatus("error");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="shell page-shell">
      <section className="page-heading">
        <p className="eyebrow">Checkout</p>
        <h1>Complete your order</h1>
        <p>
          Payment methods active now: cash on delivery or pickup, and{" "}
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
              <input
                type="text"
                name="fullName"
                required
                aria-invalid={!!formErrors.fullName}
                aria-describedby={
                  formErrors.fullName ? "fullName-error" : undefined
                }
              />
              {formErrors.fullName && (
                <p id="fullName-error" className="form-error">
                  {formErrors.fullName}
                </p>
              )}
            </label>
            <label>
              Phone number
              <input
                type="tel"
                name="phone"
                required
                aria-invalid={!!formErrors.phone}
                aria-describedby={formErrors.phone ? "phone-error" : undefined}
              />
              {formErrors.phone && (
                <p id="phone-error" className="form-error">
                  {formErrors.phone}
                </p>
              )}
            </label>
            <label>
              Delivery method
              <select
                name="deliveryMethod"
                defaultValue="delivery"
                required
                onChange={(e) => setDeliveryMethod(e.target.value)}
              >
                <option value="delivery">Delivery</option>
                <option value="pickup">Pickup</option>
              </select>
              {formErrors.deliveryMethod && (
                <p className="form-error">{formErrors.deliveryMethod}</p>
              )}
            </label>
            {deliveryMethod === "delivery" && (
              <label>
                Delivery address <span aria-label="required">*</span>
                <input
                  type="text"
                  name="address"
                  placeholder="Street and area"
                  required={deliveryMethod === "delivery"}
                  aria-invalid={!!formErrors.address}
                  aria-describedby={
                    formErrors.address ? "address-error" : undefined
                  }
                />
                {formErrors.address && (
                  <p id="address-error" className="form-error">
                    {formErrors.address}
                  </p>
                )}
              </label>
            )}
            <label>
              Payment method
              <select name="paymentMethod" defaultValue="cash" required>
                <option value="cash">Cash on delivery/pickup</option>
                <option value="mobile_money">
                  {APP_CONFIG.mobileMoneyProvider}
                </option>
              </select>
              {formErrors.paymentMethod && (
                <p className="form-error">{formErrors.paymentMethod}</p>
              )}
            </label>
            <label>
              Order notes
              <textarea
                name="notes"
                rows={4}
                placeholder="Any request for your order"
                maxLength={500}
              />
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
                    <strong>
                      {formatCurrency(item.product.price * item.quantity)}
                    </strong>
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
