/**
 * Product quantity controls component
 * Allows users to increment/decrement product quantity
 */

interface QuantityControlProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  max?: number;
}

export function QuantityControl({
  quantity,
  onQuantityChange,
  max = 99,
}: QuantityControlProps) {
  return (
    <div className="quantity-control">
      <button
        type="button"
        onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
        className="qty-btn"
        aria-label="Decrease quantity"
      >
        −
      </button>
      <input
        type="number"
        value={quantity}
        onChange={(e) => {
          const val = parseInt(e.target.value) || 1;
          onQuantityChange(Math.min(max, Math.max(1, val)));
        }}
        className="qty-input"
        min="1"
        max={max}
        aria-label="Quantity"
      />
      <button
        type="button"
        onClick={() => onQuantityChange(Math.min(max, quantity + 1))}
        className="qty-btn"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
