-- Who can see and change what. Every table has row level security.

-- Helpers. They live in "private", which is not reachable from the API.

-- The signed-in user, or null when their two-step code is still missing.
-- Every rule below uses this instead of auth.uid(), so an account with
-- two-step sign-in is locked until the code is entered.
create function private.uid() returns uuid
language sql stable security definer set search_path = '' as $$
  select auth.uid()
  where coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     or not exists (
       select 1 from auth.mfa_factors f
       where f.user_id = auth.uid() and f.status = 'verified'
     )
     or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_demo);
$$;

create function private.has_role(p_role public.user_role) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = private.uid() and p.role = p_role);
$$;

create function private.is_demo() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_demo);
$$;

create function private.my_shop() returns bigint
language sql stable security definer set search_path = '' as $$
  select s.id from public.shops s where s.owner_id = private.uid();
$$;

revoke all on schema private from public;
grant usage on schema private to anon, authenticated;
revoke all on all functions in schema private from public;
grant execute on function
  private.uid(), private.has_role(public.user_role), private.is_demo(), private.my_shop()
  to anon, authenticated;
alter default privileges in schema private revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

alter table public.profiles enable row level security;
alter table public.shops enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.favorites enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.loan_entries enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;

-- Start from nothing, then allow only what the app needs.
revoke all on all tables in schema public from anon, authenticated;

grant select on public.shops, public.categories, public.products,
  public.product_categories, public.reviews to anon, authenticated;
grant select on public.profiles, public.favorites, public.cart_items, public.orders,
  public.order_items, public.loan_entries, public.conversations, public.messages,
  public.notifications to authenticated;

grant update (full_name, phone, avatar_path) on public.profiles to authenticated;
grant update (name, description, logo_path) on public.shops to authenticated;
grant insert (shop_id, name, description, price, image_path, art, is_available) on public.products to authenticated;
grant update (name, description, price, image_path, art, is_available) on public.products to authenticated;
grant delete on public.products to authenticated;
grant insert, delete on public.product_categories, public.favorites to authenticated;
grant insert (customer_id, product_id, quantity), update (quantity), delete on public.cart_items to authenticated;
grant delete on public.reviews to authenticated;
grant insert (conversation_id, sender_id, body) on public.messages to authenticated;
grant update (read_at) on public.notifications to authenticated;

-- An admin only manages people from their own side: the demo admin sees the
-- fake people, a real admin sees the real ones.

create policy "People see themselves, admins see their side" on public.profiles
for select to authenticated using (
  id = (select private.uid())
  or ((select private.has_role('admin')) and is_demo = (select private.is_demo()))
);
create policy "People edit themselves" on public.profiles
for update to authenticated
using (id = (select private.uid())) with check (id = (select private.uid()));

create policy "Approved shops are public" on public.shops
for select to anon, authenticated using (
  (is_approved and (is_demo or not (select private.is_demo())))
  or owner_id = (select private.uid())
  or ((select private.has_role('admin')) and is_demo = (select private.is_demo()))
);
create policy "Owners edit their shop" on public.shops
for update to authenticated
using (owner_id = (select private.uid())) with check (owner_id = (select private.uid()));

create policy "Categories are public" on public.categories
for select to anon, authenticated using (true);

create policy "Products follow their shop" on public.products
for select to anon, authenticated using (
  exists (select 1 from public.shops s where s.id = shop_id)
);
create policy "Vendors add products" on public.products
for insert to authenticated with check (shop_id = (select private.my_shop()));
create policy "Vendors edit products" on public.products
for update to authenticated
using (shop_id = (select private.my_shop())) with check (shop_id = (select private.my_shop()));
create policy "Vendors delete products" on public.products
for delete to authenticated using (shop_id = (select private.my_shop()));

create policy "Product categories follow the product" on public.product_categories
for select to anon, authenticated using (
  exists (select 1 from public.products p where p.id = product_id)
);
create policy "Vendors add product categories" on public.product_categories
for insert to authenticated with check (
  exists (select 1 from public.products p where p.id = product_id and p.shop_id = (select private.my_shop()))
);
create policy "Vendors remove product categories" on public.product_categories
for delete to authenticated using (
  exists (select 1 from public.products p where p.id = product_id and p.shop_id = (select private.my_shop()))
);

create policy "Customers see their favorites" on public.favorites
for select to authenticated using (customer_id = (select private.uid()));
create policy "Customers add favorites" on public.favorites
for insert to authenticated with check (
  customer_id = (select private.uid()) and (select private.has_role('customer'))
  and exists (select 1 from public.products p where p.id = product_id)
);
create policy "Customers remove favorites" on public.favorites
for delete to authenticated using (customer_id = (select private.uid()));

create policy "Customers see their cart" on public.cart_items
for select to authenticated using (customer_id = (select private.uid()));
create policy "Customers add to their cart" on public.cart_items
for insert to authenticated with check (
  customer_id = (select private.uid()) and (select private.has_role('customer'))
  and exists (select 1 from public.products p where p.id = product_id and p.is_available)
);
create policy "Customers change their cart" on public.cart_items
for update to authenticated
using (customer_id = (select private.uid())) with check (customer_id = (select private.uid()));
create policy "Customers empty their cart" on public.cart_items
for delete to authenticated using (customer_id = (select private.uid()));

-- Orders are only written by the functions in the next migration.
-- The demo vendor never sees an order from a real person.
create policy "Orders are seen by both sides" on public.orders
for select to authenticated using (
  customer_id = (select private.uid())
  or (shop_id = (select private.my_shop()) and (is_demo or not (select private.is_demo())))
  or ((select private.has_role('admin')) and is_demo = (select private.is_demo()))
);
create policy "Order items follow the order" on public.order_items
for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id)
);

create policy "Reviews are public" on public.reviews
for select to anon, authenticated using (
  exists (select 1 from public.shops s where s.id = shop_id)
);
create policy "Authors and admins delete reviews" on public.reviews
for delete to authenticated using (
  customer_id = (select private.uid())
  or ((select private.has_role('admin')) and is_demo = (select private.is_demo()))
);

create policy "Loans are seen by the customer and admins" on public.loan_entries
for select to authenticated using (
  customer_id = (select private.uid())
  or ((select private.has_role('admin')) and is_demo = (select private.is_demo()))
);

-- Chats are private to the two people in them. Admins cannot read them.
create policy "Chats are seen by both sides" on public.conversations
for select to authenticated using (
  customer_id = (select private.uid())
  or (shop_id = (select private.my_shop()) and (is_demo or not (select private.is_demo())))
);
create policy "Messages follow the chat" on public.messages
for select to authenticated using (
  exists (select 1 from public.conversations c where c.id = conversation_id)
);
create policy "Both sides write messages" on public.messages
for insert to authenticated with check (
  sender_id = (select private.uid())
  and exists (select 1 from public.conversations c where c.id = conversation_id)
);

create policy "People see their notifications" on public.notifications
for select to authenticated using (user_id = (select private.uid()));
create policy "People mark notifications as read" on public.notifications
for update to authenticated
using (user_id = (select private.uid())) with check (user_id = (select private.uid()));

-- Photos. Anyone can open them, only the owner can add or remove them,
-- and only inside a folder named after their own user id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "People list their photos" on storage.objects
for select to authenticated using (
  bucket_id = 'photos' and (storage.foldername(name))[1] = (select private.uid())::text
);
create policy "People upload their photos" on storage.objects
for insert to authenticated with check (
  bucket_id = 'photos' and (storage.foldername(name))[1] = (select private.uid())::text
  and not (select private.is_demo())
);
create policy "People delete their photos" on storage.objects
for delete to authenticated using (
  bucket_id = 'photos' and (storage.foldername(name))[1] = (select private.uid())::text
);

-- Live updates for chat and the bell.
alter publication supabase_realtime add table public.messages, public.notifications;
