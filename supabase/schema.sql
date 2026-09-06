-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Tabel orders
create table orders (
  id uuid primary key default uuid_generate_v4(),
  order_id text unique not null,
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  notes text,
  items jsonb not null,
  subtotal int not null,
  jasa_jasprek int not null,
  ongkir int default 0,
  total int not null,
  status text default 'pending',
  payment_status text default 'pending',
  payment_method text default 'qris',
  payment_number text,
  warung text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  paid_at timestamp with time zone
);

-- Indexes
create index idx_orders_order_id on orders(order_id);
create index idx_orders_status on orders(status);
create index idx_orders_payment_status on orders(payment_status);
create index idx_orders_created_at on orders(created_at);

-- RLS
alter table orders enable row level policy;

create policy "Allow public read access" on orders
  for select using (true);

create policy "Allow service role insert" on orders
  for insert with check (true);

create policy "Allow service role update" on orders
  for update using (true);
