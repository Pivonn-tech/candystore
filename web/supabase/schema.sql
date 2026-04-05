-- Candy Store initial schema
create extension if not exists pgcrypto;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  delivery_method text not null check (delivery_method in ('delivery', 'pickup')),
  address text,
  payment_method text not null check (payment_method in ('cash', 'mobile_money')),
  notes text,
  total_amount numeric(10, 2) not null default 0,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null,
  line_total numeric(10, 2) not null
);

create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_order_items_order_id on public.order_items(order_id);

-- Public insert access for checkout submissions.
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Public can insert orders" on public.orders;
create policy "Public can insert orders"
on public.orders
for insert
to anon
with check (true);

drop policy if exists "Public can insert order items" on public.order_items;
create policy "Public can insert order items"
on public.order_items
for insert
to anon
with check (true);
