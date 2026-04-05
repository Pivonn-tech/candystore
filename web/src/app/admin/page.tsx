import { APP_CONFIG } from "@/lib/app-config";
import { formatCurrency } from "@/lib/currency";
import { products } from "@/lib/products";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

const fallbackStatuses = [
  { id: "ORD-1001", customer: "Walk-in Customer", total: 21.5, status: "Pending" },
  { id: "ORD-1002", customer: "Sarah K.", total: 18, status: "Processing" },
  { id: "ORD-1003", customer: "Daniel M.", total: 33.75, status: "Delivered" },
];

export default async function AdminPage() {
  const supabase = getSupabaseAdminClient();
  const statuses = [...fallbackStatuses];

  if (supabase) {
    const { data } = await supabase
      .from("orders")
      .select("id, full_name, total_amount, status")
      .order("created_at", { ascending: false })
      .limit(10);

    if (data?.length) {
      statuses.splice(
        0,
        statuses.length,
        ...data.map((order) => ({
          id: order.id.slice(0, 8).toUpperCase(),
          customer: order.full_name,
          total: Number(order.total_amount),
          status: order.status,
        })),
      );
    }
  }

  const totalProducts = products.length;
  const totalOrders = statuses.length;
  const pendingOrders = statuses.filter((order) => order.status === "Pending").length;

  return (
    <main className="shell page-shell">
      <section className="page-heading">
        <p className="eyebrow">Admin Dashboard</p>
        <h1>Store management overview</h1>
        <p>
          Track orders, products, and daily priorities from one place. Bootstrap
          admin account: {APP_CONFIG.bootstrapAdminEmail}
        </p>
      </section>

      <section className="stats-grid">
        <article className="card stat-card">
          <p>Products</p>
          <strong>{totalProducts}</strong>
        </article>
        <article className="card stat-card">
          <p>Orders Today</p>
          <strong>{totalOrders}</strong>
        </article>
        <article className="card stat-card">
          <p>Pending Orders</p>
          <strong>{pendingOrders}</strong>
        </article>
      </section>

      <section className="card admin-table-wrapper">
        <h2>Recent orders</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Status</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {statuses.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.customer}</td>
                <td>{order.status}</td>
                <td>{formatCurrency(order.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
