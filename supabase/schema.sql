-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Tabel products (menu geprek)
create table products (
  id uuid primary key default uuid_generate_v4(),
  nama text not null,
  deskripsi text,
  harga int not null,
  kategori text not null,
  warung text not null,
  foto text,
  tersedia boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Tabel ongkir
create table ongkir (
  id uuid primary key default uuid_generate_v4(),
  nama text not null,
  jarak_min int not null default 0,
  jarak_max int not null,
  biaya int not null,
  aktif boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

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
create index idx_products_warung on products(warung);
create index idx_products_kategori on products(kategori);
create index idx_orders_order_id on orders(order_id);
create index idx_orders_status on orders(status);
create index idx_orders_payment_status on orders(payment_status);
create index idx_orders_created_at on orders(created_at);

-- RLS
alter table products enable row level policy;
alter table ongkir enable row level policy;
alter table orders enable row level policy;

create policy "Allow public read products" on products for select using (true);
create policy "Allow service role products" on products for all using (true);

create policy "Allow public read ongkir" on ongkir for select using (true);
create policy "Allow service role ongkir" on ongkir for all using (true);

create policy "Allow public read orders" on orders for select using (true);
create policy "Allow service role orders" on orders for all using (true);

-- Insert default ongkir
insert into ongkir (nama, jarak_min, jarak_max, biaya) values
  ('Dalam 3 km', 0, 3, 0),
  ('3-5 km', 3, 5, 2000),
  ('Luar 5 km', 5, 10, 5000);
