import { getSupabasePublicClient } from "@/lib/supabase/public";
import {
  apiError,
  apiSuccess,
  safeJsonParse,
  validateContentType,
  validateMethod,
  validateOrigin,
} from "@/lib/middleware";
import { z } from "zod";

const orderItemSchema = z.object({
  productId: z.string().min(1),
  productName: z.string().min(1),
  price: z.number().positive(),
  quantity: z.number().int().positive(),
});

const checkoutSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(5),
  deliveryMethod: z.enum(["delivery", "pickup"]),
  address: z
    .string()
    .refine(
      (val) => !val || val.length >= 5,
      "Address must be at least 5 characters if provided",
    ),
  paymentMethod: z.enum(["cash", "mobile_money"]),
  notes: z.string().max(500).optional(),
  items: z.array(orderItemSchema).min(1),
});

export async function POST(request: Request) {
  // Validate HTTP method
  const methodValidation = validateMethod(request, ["POST"]);
  if (!methodValidation.valid) {
    return apiError(methodValidation.error || "Invalid method", 405);
  }

  // Validate content type
  const contentTypeValidation = validateContentType(request);
  if (!contentTypeValidation.valid) {
    return apiError(contentTypeValidation.error || "Invalid content type", 400);
  }

  // Validate origin (basic CSRF protection)
  const originValidation = validateOrigin(request);
  if (!originValidation.valid) {
    return apiError(originValidation.error || "Invalid origin", 403);
  }

  // Parse JSON safely
  let payload;
  try {
    payload = await safeJsonParse(request);
  } catch (error) {
    return apiError("Invalid request body", 400);
  }

  // Validate payload schema
  const parsed = checkoutSchema.safeParse(payload);

  if (!parsed.success) {
    return apiError("Invalid order data", 400, parsed.error.flatten());
  }

  const supabase = getSupabasePublicClient();

  if (!supabase) {
    console.error("Supabase not configured");
    return apiError("Order service temporarily unavailable", 503);
  }

  const {
    fullName,
    phone,
    deliveryMethod,
    address,
    paymentMethod,
    notes,
    items,
  } = parsed.data;

  // Validate that address is required for delivery
  if (deliveryMethod === "delivery" && !address) {
    return apiError("Address is required for delivery", 400);
  }

  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  try {
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        full_name: fullName,
        phone,
        delivery_method: deliveryMethod,
        address: address || null,
        payment_method: paymentMethod,
        notes: notes || null,
        total_amount: totalAmount,
        status: "Pending",
      })
      .select("id")
      .single();

    if (orderError || !order) {
      console.error("Order creation error:", orderError);
      return apiError("Failed to create order", 500);
    }

    const orderItems = items.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      product_name: item.productName,
      quantity: item.quantity,
      unit_price: item.price,
      line_total: item.price * item.quantity,
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItems);

    if (itemsError) {
      console.error("Order items insertion error:", itemsError);
      return apiError("Failed to save order items", 500);
    }

    return apiSuccess({ success: true, orderId: order.id }, 201);
  } catch (error) {
    console.error("Unexpected error in order creation:", error);
    return apiError("An unexpected error occurred", 500);
  }
}
