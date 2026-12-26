-- Tables, types and indexes for Campus Crave.

create schema if not exists private;

create type public.user_role as enum ('customer', 'vendor', 'admin');
create type public.order_status as enum ('placed', 'preparing', 'ready', 'collected', 'cancelled');
create type public.payment_method as enum ('cash', 'loan');
create type public.loan_entry_kind as enum ('order', 'refund', 'repayment');

-- One row per person. Sign-in details live in auth.users.
-- is_demo marks the fake people used by the demo accounts.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'customer',
  full_name text not null check (char_length(full_name) between 1 and 80),
  email text not null,
  email_verified boolean not null default false,
  phone text check (phone ~ '^01[0-9]{9}$'),
  avatar_path text check (avatar_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$'),
  loan_enabled boolean not null default false,
  loan_limit numeric(10, 2) not null default 0 check (loan_limit between 0 and 50000),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index profiles_role_idx on public.profiles (is_demo, role, created_at desc);

create table public.shops (
  id bigint generated always as identity primary key,
  owner_id uuid not null unique references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  description text not null default '' check (char_length(description) <= 400),
  logo_path text check (logo_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$'),
  is_approved boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.categories (
  id smallint generated always as identity primary key,
  name text not null unique,
  position smallint not null
);

insert into public.categories (name, position) values
  ('Breakfast', 1), ('Lunch', 2), ('Snacks', 3), ('Dessert', 4),
  ('Beverages', 5), ('Fast Food', 6), ('Bengali', 7), ('Chinese', 8);

-- rating_average and rating_count are kept up to date by a trigger on reviews.
-- art is the name of a built-in drawing, used when there is no photo.
create table public.products (
  id bigint generated always as identity primary key,
  shop_id bigint not null references public.shops (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  description text not null check (char_length(description) between 1 and 600),
  price numeric(10, 2) not null check (price between 1 and 100000),
  image_path text check (image_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$'),
  art text check (art ~ '^[a-z-]{1,30}$'),
  is_available boolean not null default true,
  rating_average numeric(3, 2) not null default 0,
  rating_count integer not null default 0,
  seed_key text unique,
  created_at timestamptz not null default now()
);
create index products_shop_idx on public.products (shop_id);

create table public.product_categories (
  product_id bigint not null references public.products (id) on delete cascade,
  category_id smallint not null references public.categories (id) on delete cascade,
  primary key (product_id, category_id)
);
create index product_categories_category_idx on public.product_categories (category_id);

create table public.favorites (
  customer_id uuid not null references public.profiles (id) on delete cascade,
  product_id bigint not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (customer_id, product_id)
);
create index favorites_product_idx on public.favorites (product_id);

create table public.cart_items (
  customer_id uuid not null references public.profiles (id) on delete cascade,
  product_id bigint not null references public.products (id) on delete cascade,
  quantity smallint not null default 1 check (quantity between 1 and 20),
  created_at timestamptz not null default now(),
  primary key (customer_id, product_id)
);
create index cart_items_product_idx on public.cart_items (product_id);

-- Names and prices are copied at order time, so old orders never change.
create table public.orders (
  id bigint generated always as identity (start with 1001) primary key,
  customer_id uuid not null references public.profiles (id),
  shop_id bigint not null references public.shops (id),
  customer_name text not null,
  customer_phone text,
  shop_name text not null,
  status public.order_status not null default 'placed',
  payment public.payment_method not null default 'cash',
  total numeric(10, 2) not null check (total > 0),
  note text not null default '' check (char_length(note) <= 200),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_customer_idx on public.orders (customer_id, created_at desc);
create index orders_shop_idx on public.orders (shop_id, created_at desc);
create index orders_world_idx on public.orders (is_demo, created_at desc);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders (id) on delete cascade,
  product_id bigint references public.products (id) on delete set null,
  name text not null,
  price numeric(10, 2) not null,
  quantity smallint not null check (quantity between 1 and 20)
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);

create table public.reviews (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products (id) on delete cascade,
  shop_id bigint not null references public.shops (id) on delete cascade,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  author_name text not null,
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 500),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  unique (product_id, customer_id)
);
create index reviews_shop_idx on public.reviews (shop_id, created_at desc);
create index reviews_customer_idx on public.reviews (customer_id);

-- Every taka a customer borrows or pays back. The balance is the sum of amount.
create table public.loan_entries (
  id bigint generated always as identity primary key,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  order_id bigint references public.orders (id) on delete cascade,
  kind public.loan_entry_kind not null,
  amount numeric(10, 2) not null check (amount <> 0),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index loan_entries_customer_idx on public.loan_entries (customer_id, created_at desc);
create index loan_entries_order_idx on public.loan_entries (order_id);

create table public.conversations (
  id bigint generated always as identity primary key,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  shop_id bigint not null references public.shops (id) on delete cascade,
  customer_name text not null,
  shop_name text not null,
  is_demo boolean not null default false,
  last_message text not null default '',
  last_message_at timestamptz not null default now(),
  last_sender_id uuid,
  customer_read_at timestamptz not null default now(),
  shop_read_at timestamptz not null default now(),
  unique (customer_id, shop_id)
);
create index conversations_shop_idx on public.conversations (shop_id, last_message_at desc);

create table public.messages (
  id bigint generated always as identity primary key,
  conversation_id bigint not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index messages_conversation_idx on public.messages (conversation_id, created_at);
create index messages_sender_idx on public.messages (sender_id, created_at desc);

create table public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text not null default '',
  href text not null default '/',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
