-- Nobody should meet an empty app. A real admin now also manages the sample
-- people and shops, and a new vendor starts with sample food and orders.

-- ---------- Admins ----------

-- The demo admin still sees only the fake people. A real admin sees everyone.
create function private.admin_sees(p_demo boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_role('admin') and (p_demo or not private.is_demo());
$$;

alter policy "People see themselves, admins see their side" on public.profiles using (
  id = (select private.uid())
  or ((select private.has_role('admin')) and (is_demo or not (select private.is_demo())))
);
alter policy "Approved shops are public" on public.shops using (
  (is_approved and (is_demo or not (select private.is_demo())))
  or owner_id = (select private.uid())
  or ((select private.has_role('admin')) and (is_demo or not (select private.is_demo())))
);
alter policy "Orders are seen by both sides" on public.orders using (
  customer_id = (select private.uid())
  or (shop_id = (select private.my_shop()) and (is_demo or not (select private.is_demo())))
  or ((select private.has_role('admin')) and (is_demo or not (select private.is_demo())))
);
alter policy "Authors and admins delete reviews" on public.reviews using (
  customer_id = (select private.uid())
  or ((select private.has_role('admin')) and (is_demo or not (select private.is_demo())))
);
alter policy "Loans are seen by the customer and admins" on public.loan_entries using (
  customer_id = (select private.uid())
  or ((select private.has_role('admin')) and (is_demo or not (select private.is_demo())))
);

create or replace function private.require_admin_for(p_demo boolean) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if p_demo is null or not private.admin_sees(p_demo) then
    raise exception 'You are not allowed to do this' using errcode = '42501';
  end if;
end $$;

create or replace function private.set_order_status(p_order bigint, p_status public.order_status) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v public.orders;
  v_is_customer boolean;
  v_is_staff boolean;
begin
  select * into v from public.orders where id = p_order for update;
  -- Customers have no shop, and a comparison with null is null. Null must mean "no".
  v_is_customer := coalesce(v.customer_id = private.uid(), false);
  v_is_staff := coalesce(v.shop_id = private.my_shop() and (v.is_demo or not private.is_demo()), false)
    or coalesce(private.admin_sees(v.is_demo), false);
  if not (v_is_customer or v_is_staff) then
    raise exception 'Order not found' using errcode = '42501';
  end if;

  if not (
    (p_status = 'cancelled' and (v.status = 'placed' or (v_is_staff and v.status = 'preparing')))
    or (v_is_staff and (v.status, p_status) in (('placed', 'preparing'), ('preparing', 'ready'), ('ready', 'collected')))
  ) then
    raise exception 'This order is already %', v.status;
  end if;

  update public.orders set status = p_status, updated_at = now() where id = p_order;

  if p_status = 'cancelled' and v.payment = 'loan' then
    insert into public.loan_entries (customer_id, order_id, kind, amount, is_demo)
    values (v.customer_id, v.id, 'refund', -v.total, v.is_demo);
  end if;

  if v_is_staff then
    perform private.notify(v.customer_id,
      case p_status
        when 'preparing' then 'Your food is being made'
        when 'ready' then 'Ready to collect'
        when 'collected' then 'Enjoy your meal'
        else 'Order cancelled'
      end,
      'Order #' || v.id || ' from ' || v.shop_name, '/orders/' || v.id);
  else
    perform private.notify(s.owner_id, 'Order #' || v.id || ' was cancelled', v.customer_name, '/vendor/orders')
    from public.shops s where s.id = v.shop_id and (v.is_demo or not s.is_demo);
  end if;
end $$;

-- ---------- New vendors ----------

-- Fills a new shop once: food the vendor can change, two weeks of orders,
-- a few reviews and one question. The customers are sample people nobody can
-- sign in as. The rows are not marked is_demo, because the demo accounts must
-- not see a real shop and the nightly reset must not remove them.
create function private.fill_new_shop(p_owner uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_shop public.shops;
  v_people public.profiles[];
  v_person public.profiles;
  v_order bigint;
  v_chat bigint;
  v_when timestamptz;
  v_status public.order_status;
  v_today timestamptz := date_trunc('day', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka';
  i int;
begin
  select * into v_shop from public.shops where owner_id = p_owner;
  if v_shop.id is null or exists (select 1 from public.products where shop_id = v_shop.id) then return; end if;

  insert into public.products (shop_id, name, description, price, art)
  select v_shop.id, name, description, price, art from private.demo_products
  where seed_key in ('khichuri', 'paratha', 'burger', 'fries', 'cha', 'lassi') order by seed_key;
  insert into public.product_categories (product_id, category_id)
  select p.id, c.id from public.products p
  join private.demo_products d on d.name = p.name
  join public.categories c on c.name = any (d.categories)
  where p.shop_id = v_shop.id;

  select array_agg(p order by p.id) into v_people from public.profiles p
  join private.demo_people d on d.id = p.id
  where d.role = 'customer' and d.email not like 'demo.%';
  if v_people is null then return; end if;

  for i in 1..28 loop
    v_person := v_people[1 + (i * 3) % array_length(v_people, 1)];
    if i <= 24 then
      v_when := v_today - make_interval(days => 1 + (i * 5) % 13) + make_interval(mins => 510 + (i * 53) % 600);
      v_status := case when i % 12 = 0 then 'cancelled' else 'collected' end;
    else
      v_when := now() - make_interval(mins => (29 - i) * 8);
      v_status := (array['ready', 'preparing', 'placed', 'placed'])[i - 24];
    end if;

    insert into public.orders (customer_id, shop_id, customer_name, customer_phone, shop_name, status, total, note, created_at, updated_at)
    values (v_person.id, v_shop.id, v_person.full_name, v_person.phone, v_shop.name, v_status, 1,
      'Sample order', v_when, least(v_when + interval '20 minutes', now()))
    returning id into v_order;
    insert into public.order_items (order_id, product_id, name, price, quantity)
    select v_order, x.id, x.name, x.price, 1 + (i + x.n) % 2
    from (select id, name, price, row_number() over (order by id) as n from public.products where shop_id = v_shop.id) x
    where x.n in (1 + i % 6, 1 + (i * 2 + 3) % 6);
    update public.orders set total = (select sum(price * quantity) from public.order_items where order_id = v_order)
    where id = v_order;
  end loop;

  insert into public.reviews (product_id, shop_id, customer_id, author_name, rating, comment, created_at)
  select x.product_id, v_shop.id, x.customer_id, split_part(x.customer_name, ' ', 1), c.rating, c.comment, x.at
  from (
    select i.product_id, o.customer_id, o.customer_name, max(o.updated_at) as at,
      row_number() over (order by i.product_id, o.customer_id) as n
    from public.orders o join public.order_items i on i.order_id = o.id
    where o.shop_id = v_shop.id and o.status = 'collected'
    group by i.product_id, o.customer_id, o.customer_name
  ) x
  join private.demo_comments c on c.id = x.n % 8
  where x.n % 3 = 0;

  v_person := v_people[2];
  insert into public.conversations (customer_id, shop_id, customer_name, shop_name)
  values (v_person.id, v_shop.id, v_person.full_name, v_shop.name) returning id into v_chat;
  insert into public.messages (conversation_id, sender_id, body, created_at)
  values (v_chat, v_person.id, 'Hi! Are you open on Saturday? (sample message)', now() - interval '12 minutes');
  update public.conversations set shop_read_at = now() - interval '1 day' where id = v_chat;

  perform private.notify(p_owner, 'Welcome! Your shop has sample food and orders',
    'Try everything. The food is yours to change or delete.', '/vendor/products');
exception when others then
  -- Sample data must never stop someone from signing up.
  raise warning 'No sample data for the new shop: %', sqlerrm;
end $$;

create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_form jsonb := coalesce(new.raw_user_meta_data, '{}');
  v_demo boolean := coalesce((new.raw_app_meta_data ->> 'demo')::boolean, false);
  v_role public.user_role := case when v_form ->> 'account_type' = 'vendor' then 'vendor' else 'customer' end;
  v_name text := left(coalesce(
    nullif(btrim(v_form ->> 'full_name'), ''), nullif(btrim(v_form ->> 'name'), ''),
    split_part(new.email, '@', 1), 'Student'), 80);
  v_shop text := left(coalesce(nullif(btrim(v_form ->> 'shop_name'), ''), v_name), 60);
begin
  if v_demo and new.raw_app_meta_data ->> 'role' = 'admin' then v_role := 'admin'; end if;

  insert into public.profiles (id, role, full_name, email, email_verified, phone, is_demo)
  values (
    new.id, v_role, v_name, coalesce(new.email, ''), new.email_confirmed_at is not null,
    case when v_form ->> 'phone' ~ '^01[0-9]{9}$' then v_form ->> 'phone' end, v_demo
  );
  if v_role = 'vendor' then
    insert into public.shops (owner_id, name, is_demo) values (new.id, v_shop, v_demo);
    if new.email_confirmed_at is not null then
      if not v_demo then perform private.fill_new_shop(new.id); end if;
      perform private.notify_admins(v_demo, 'New shop to approve', v_shop, '/admin/vendors');
    end if;
  end if;
  return new;
end $$;

create or replace function private.handle_user_updated() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_shop public.shops;
begin
  update public.profiles set email = coalesce(new.email, ''), email_verified = new.email_confirmed_at is not null
  where id = new.id;
  if old.email_confirmed_at is null and new.email_confirmed_at is not null then
    select * into v_shop from public.shops where owner_id = new.id;
    if found then
      if not v_shop.is_demo then perform private.fill_new_shop(new.id); end if;
      perform private.notify_admins(v_shop.is_demo, 'New shop to approve', v_shop.name, '/admin/vendors');
    end if;
  end if;
  return new;
end $$;

create or replace function private.open_chat(p_shop bigint, p_order bigint) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_customer public.profiles; v_shop public.shops; v_order public.orders; v_id bigint;
begin
  if p_order is not null then
    select * into v_order from public.orders
    where id = p_order and (
      customer_id = private.uid()
      or (shop_id = private.my_shop() and (is_demo or not private.is_demo())));
    select * into v_customer from public.profiles where id = v_order.customer_id;
    select * into v_shop from public.shops where id = v_order.shop_id;
  else
    select * into v_customer from public.profiles where id = private.uid() and role = 'customer';
    select * into v_shop from public.shops where id = p_shop and is_approved;
  end if;
  if v_customer.id is null or v_shop.id is null then
    raise exception 'This chat is not available' using errcode = '42501';
  end if;
  if v_customer.is_demo <> v_shop.is_demo then
    raise exception 'This is a sample %, so nobody can answer messages',
      case when v_shop.is_demo then 'shop' else 'customer' end;
  end if;
  insert into public.conversations (customer_id, shop_id, customer_name, shop_name, is_demo)
  values (v_customer.id, v_shop.id, v_customer.full_name, v_shop.name, v_customer.is_demo)
  on conflict (customer_id, shop_id) do update
    set customer_name = excluded.customer_name, shop_name = excluded.shop_name
  returning id into v_id;
  return v_id;
end $$;
