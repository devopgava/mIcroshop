-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- 1. STORES (Profile/Settings for the shop)
-- Linked to auth.users 1:1
create table public.stores (
  id uuid references auth.users not null primary key,
  name text not null,
  slug text unique not null, -- for microshop.app/slug
  description text,
  logo_url text,
  primary_color text default '#000000',
  currency text default 'EUR',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. PRODUCTS
create table public.products (
  id uuid default uuid_generate_v4() primary key,
  store_id uuid references public.stores(id) on delete cascade not null,
  name text not null,
  description text,
  price decimal(10,2) not null,
  compare_at_price decimal(10,2), -- for discounts
  stock_quantity integer default 0,
  image_url text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. ORDERS
create table public.orders (
  id uuid default uuid_generate_v4() primary key,
  store_id uuid references public.stores(id) on delete cascade not null,
  customer_email text not null,
  customer_name text,
  total_amount decimal(10,2) not null,
  status text default 'pending' check (status in ('pending', 'paid', 'shipped', 'cancelled')),
  payment_intent_id text, -- Stripe Payment Intent ID
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. ORDER ITEMS
create table public.order_items (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete set null, -- Keep record even if product deleted
  quantity integer not null default 1,
  price_at_purchase decimal(10,2) not null, -- Snapshot of price
  product_name_snapshot text -- Snapshot of name
);

-- RLS POLICIES ------------------------------------------------

alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Stores: Public read (for storefront), Owner write
create policy "Public stores are viewable by everyone"
  on public.stores for select using (true);

create policy "Users can insert their own store"
  on public.stores for insert with check (auth.uid() = id);

create policy "Users can update their own store"
  on public.stores for update using (auth.uid() = id);

-- Products: Public read (active only or owner), Owner write
create policy "Public active products are viewable by everyone"
  on public.products for select using (is_active = true or auth.uid() = store_id);

create policy "Owners can manage their products"
  on public.products for all using (auth.uid() = store_id);

-- Orders: Owner read/write, Public insert (checkout)
create policy "Owners can view orders for their store"
  on public.orders for select using (auth.uid() = store_id);

create policy "Anyone can create an order"
  on public.orders for insert with check (true); 
  -- Note: In a real app, we might restrict this to server-side or signed requests to prevent spam

-- Order Items: Same as orders
create policy "Owners can view order items"
  on public.order_items for select using (
    exists (select 1 from public.orders where orders.id = order_items.order_id and orders.store_id = auth.uid())
  );

create policy "Anyone can create order items"
  on public.order_items for insert with check (true);

-- STORAGE BUCKETS (Script to run in SQL Editor)
-- insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true);
-- insert into storage.buckets (id, name, public) values ('store-logos', 'store-logos', true);

-- STORAGE POLICIES
-- create policy "Public Access" on storage.objects for select using ( bucket_id in ('product-images', 'store-logos') );
-- create policy "Owner Upload" on storage.objects for insert with check ( bucket_id in ('product-images', 'store-logos') and auth.uid()::text = (storage.foldername(name))[1] );

-- PERFORMANCE INDEXES
create index if not exists products_store_id_idx on public.products(store_id);
create index if not exists orders_store_id_idx on public.orders(store_id);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists stores_slug_idx on public.stores(slug);

