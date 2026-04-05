import { getSupabasePublicClient } from "@/lib/supabase/public";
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
  address: z.string().optional(),
  paymentMethod: z.enum(["cash", "mobile_money"]),
  notes: z.string().optional(),
  items: z.array(orderItemSchema).min(1),
});

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = checkoutSchema.safeParse(payload);

  if (!parsed.success) {
    return Response.json(
      { error: "Invalid order payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const supabase = getSupabasePublicClient();

  if (!supabase) {
    return Response.json(
      {
        error:
          "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      },
      { status: 503 },
    );
  }

  const { fullName, phone, deliveryMethod, address, paymentMethod, notes, items } =
    parsed.data;

  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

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
    return Response.json(
      { error: "Failed to create order", details: orderError?.message },
      { status: 500 },
    );
  }

  const orderItems = items.map((item) => ({
    order_id: order.id,
    product_id: item.productId,
    product_name: item.productName,
    quantity: item.quantity,
    unit_price: item.price,
    line_total: item.price * item.quantity,
  }));

  const { error: itemsError } = await supabase.from("order_items").insert(orderItems);

  if (itemsError) {
    return Response.json(
      { error: "Order created but failed to save items", details: itemsError.message },
      { status: 500 },
    );
  }

  return Response.json({ success: true, orderId: order.id }, { status: 201 });
}
