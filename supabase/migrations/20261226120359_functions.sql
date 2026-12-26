-- Everything that needs more than one step, or a check the user must not skip.
-- The work happens in "private". The functions in "public" are thin doors to it.

create function private.notify(p_user uuid, p_title text, p_body text, p_href text) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, title, body, href) values (p_user, p_title, p_body, p_href);
$$;

create function private.notify_admins(p_demo boolean, p_title text, p_body text, p_href text) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, title, body, href)
  select id, p_title, p_body, p_href from public.profiles where role = 'admin' and is_demo = p_demo;
$$;

create function private.taka(p_amount numeric) returns text
language sql immutable set search_path = '' as $$
  select '৳' || trim(trailing '.' from trim(trailing '0' from to_char(p_amount, 'FM999999990.00')));
$$;

-- ---------- Sign-up ----------

-- Creates the profile (and the shop of a vendor) for every new account.
-- The role comes from the sign-up form, so only customer and vendor are accepted.
-- "demo" and "admin" come from app_metadata, which users cannot write.
create function private.handle_new_user() returns trigger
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
      perform private.notify_admins(v_demo, 'New shop to approve', v_shop, '/admin/vendors');
    end if;
  end if;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function private.handle_new_user();

create function private.handle_user_updated() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_shop public.shops;
begin
  update public.profiles set email = coalesce(new.email, ''), email_verified = new.email_confirmed_at is not null
  where id = new.id;
  if old.email_confirmed_at is null and new.email_confirmed_at is not null then
    select * into v_shop from public.shops where owner_id = new.id;
    if found then
      perform private.notify_admins(v_shop.is_demo, 'New shop to approve', v_shop.name, '/admin/vendors');
    end if;
  end if;
  return new;
end $$;

create trigger on_auth_user_updated after update of email, email_confirmed_at on auth.users
for each row execute function private.handle_user_updated();

-- The demo accounts are shared, so nobody may change their sign-in details.
create function private.protect_demo_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.profiles p where p.id = old.id and p.is_demo)
     and (new.encrypted_password is distinct from old.encrypted_password
       or new.email is distinct from old.email
       or new.email_change is distinct from old.email_change
       or new.phone is distinct from old.phone
       or new.raw_app_meta_data is distinct from old.raw_app_meta_data) then
    raise exception 'Demo accounts cannot change their sign-in details';
  end if;
  return new;
end $$;

create trigger protect_demo_user before update on auth.users
for each row execute function private.protect_demo_user();

-- ---------- Ratings and chat ----------

create function private.update_rating() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_product bigint := coalesce(new.product_id, old.product_id);
begin
  update public.products p set
    rating_count = r.total, rating_average = r.average
  from (
    select count(*)::int as total, coalesce(round(avg(rating), 2), 0) as average
    from public.reviews where product_id = v_product
  ) r
  where p.id = v_product;
  return null;
end $$;

create trigger update_rating after insert or update or delete on public.reviews
for each row execute function private.update_rating();

create function private.limit_messages() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.messages
      where sender_id = new.sender_id and created_at > now() - interval '1 minute') >= 20 then
    raise exception 'You are sending messages too fast. Please wait a minute.' using errcode = 'P0001';
  end if;
  return new;
end $$;

create trigger limit_messages before insert on public.messages
for each row execute function private.limit_messages();

create function private.update_conversation() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.conversations set
    last_message = left(new.body, 120),
    last_message_at = new.created_at,
    last_sender_id = new.sender_id,
    customer_read_at = case when customer_id = new.sender_id then new.created_at else customer_read_at end,
    shop_read_at = case when customer_id <> new.sender_id then new.created_at else shop_read_at end
  where id = new.conversation_id;
  return null;
end $$;

create trigger update_conversation after insert on public.messages
for each row execute function private.update_conversation();

-- ---------- Loans ----------

create view public.loan_balances with (security_invoker = true) as
  select customer_id, sum(amount)::numeric(10, 2) as balance
  from public.loan_entries group by customer_id;
grant select on public.loan_balances to authenticated;

create function private.require_admin_for(p_demo boolean) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_role('admin') or p_demo is distinct from private.is_demo() then
    raise exception 'You are not allowed to do this' using errcode = '42501';
  end if;
end $$;

create function private.set_loan(p_customer uuid, p_enabled boolean, p_limit numeric) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.profiles;
begin
  select * into v from public.profiles where id = p_customer and role = 'customer' for update;
  perform private.require_admin_for(v.is_demo);
  if p_limit is null or p_limit < 0 or p_limit > 50000 then
    raise exception 'The limit must be between 0 and 50000';
  end if;
  update public.profiles set loan_enabled = p_enabled, loan_limit = p_limit where id = p_customer;
  if p_enabled then
    perform private.notify(p_customer, 'You can eat now and pay later',
      'Your limit is ' || private.taka(p_limit), '/loan');
  elsif v.loan_enabled then
    perform private.notify(p_customer, 'Pay later is turned off', 'You can still order with cash', '/loan');
  end if;
end $$;

create function private.record_repayment(p_customer uuid, p_amount numeric) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.profiles; v_balance numeric;
begin
  select * into v from public.profiles where id = p_customer and role = 'customer' for update;
  perform private.require_admin_for(v.is_demo);
  select coalesce(sum(amount), 0) into v_balance from public.loan_entries where customer_id = p_customer;
  if p_amount is null or p_amount <= 0 or p_amount > v_balance then
    raise exception 'The amount must be between 1 and %', private.taka(v_balance);
  end if;
  insert into public.loan_entries (customer_id, kind, amount, is_demo)
  values (p_customer, 'repayment', -p_amount, v.is_demo);
  perform private.notify(p_customer, 'Payment received',
    private.taka(p_amount) || ' paid back, ' || private.taka(v_balance - p_amount) || ' left', '/loan');
end $$;

-- ---------- Orders ----------

-- Turns the cart into one order per shop. Prices are read here, never sent by the browser.
create function private.place_order(p_payment public.payment_method, p_note text) returns bigint[]
language plpgsql security definer set search_path = '' as $$
declare
  v_me public.profiles;
  v_shop record;
  v_total numeric;
  v_balance numeric;
  v_problem text;
  v_order bigint;
  v_orders bigint[] := '{}';
begin
  -- The lock makes a double click wait, so it finds an empty cart.
  select * into v_me from public.profiles where id = private.uid() for update;
  if v_me.role is distinct from 'customer' then
    raise exception 'Only customers can order' using errcode = '42501';
  end if;
  if (select count(*) from public.orders where customer_id = v_me.id and status = 'placed') >= 20 then
    raise exception 'You have too many open orders. Wait until the shops accept them.';
  end if;

  select p.name into v_problem
  from public.cart_items c
  join public.products p on p.id = c.product_id
  join public.shops s on s.id = p.shop_id
  where c.customer_id = v_me.id
    and (not p.is_available or not s.is_approved or (v_me.is_demo and not s.is_demo))
  limit 1;
  if v_problem is not null then
    raise exception '% is not available right now. Remove it to continue.', v_problem;
  end if;

  select sum(p.price * c.quantity) into v_total
  from public.cart_items c join public.products p on p.id = c.product_id
  where c.customer_id = v_me.id;
  if v_total is null then raise exception 'Your cart is empty'; end if;

  if p_payment = 'loan' then
    select coalesce(sum(amount), 0) into v_balance from public.loan_entries where customer_id = v_me.id;
    if not v_me.loan_enabled then raise exception 'Pay later is not turned on for you'; end if;
    if v_balance + v_total > v_me.loan_limit then
      raise exception 'This is over your pay later limit. You have % left.',
        private.taka(greatest(v_me.loan_limit - v_balance, 0));
    end if;
  end if;

  for v_shop in
    select s.id, s.name, s.owner_id, sum(p.price * c.quantity) as total
    from public.cart_items c
    join public.products p on p.id = c.product_id
    join public.shops s on s.id = p.shop_id
    where c.customer_id = v_me.id
    group by s.id order by s.id
  loop
    insert into public.orders (customer_id, shop_id, customer_name, customer_phone, shop_name, payment, total, note, is_demo)
    values (v_me.id, v_shop.id, v_me.full_name, v_me.phone, v_shop.name, p_payment, v_shop.total,
      left(btrim(coalesce(p_note, '')), 200), v_me.is_demo)
    returning id into v_order;

    insert into public.order_items (order_id, product_id, name, price, quantity)
    select v_order, p.id, p.name, p.price, c.quantity
    from public.cart_items c join public.products p on p.id = c.product_id
    where c.customer_id = v_me.id and p.shop_id = v_shop.id;

    if p_payment = 'loan' then
      insert into public.loan_entries (customer_id, order_id, kind, amount, is_demo)
      values (v_me.id, v_order, 'order', v_shop.total, v_me.is_demo);
    end if;

    perform private.notify(v_shop.owner_id, 'New order #' || v_order,
      private.taka(v_shop.total), '/vendor/orders')
    where v_me.is_demo or not exists (select 1 from public.shops s where s.id = v_shop.id and s.is_demo);
    v_orders := v_orders || v_order;
  end loop;

  delete from public.cart_items where customer_id = v_me.id;
  return v_orders;
end $$;

-- placed -> preparing -> ready -> collected. A customer can cancel until the
-- shop starts, a shop can cancel until the food is ready.
create function private.set_order_status(p_order bigint, p_status public.order_status) returns void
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
    or coalesce(private.has_role('admin') and v.is_demo = private.is_demo(), false);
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

-- ---------- Shops, reviews, chat ----------

create function private.set_shop_approval(p_shop bigint, p_approved boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.shops;
begin
  select * into v from public.shops where id = p_shop for update;
  perform private.require_admin_for(v.is_demo);
  update public.shops set is_approved = p_approved where id = p_shop;
  -- A paused shop is hidden, so its food must not stay behind in a cart.
  if not p_approved then
    delete from public.cart_items c using public.products p where p.id = c.product_id and p.shop_id = p_shop;
  end if;
  perform private.notify(v.owner_id,
    case when p_approved then 'Your shop is open' else 'Your shop is paused' end,
    case when p_approved then 'Students can now order from ' || v.name else 'Students cannot see ' || v.name || ' now' end,
    '/vendor');
end $$;

-- Only someone who collected the food can review it.
create function private.save_review(p_product bigint, p_rating int, p_comment text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me public.profiles; v_product public.products; v_owner uuid; v_shop_demo boolean;
begin
  select * into v_me from public.profiles where id = private.uid();
  select * into v_product from public.products where id = p_product;
  if v_me.id is null or not exists (
    select 1 from public.orders o join public.order_items i on i.order_id = o.id
    where o.customer_id = v_me.id and o.status = 'collected' and i.product_id = p_product
  ) then
    raise exception 'You can review food after you collect it' using errcode = '42501';
  end if;
  insert into public.reviews (product_id, shop_id, customer_id, author_name, rating, comment, is_demo)
  values (p_product, v_product.shop_id, v_me.id, split_part(v_me.full_name, ' ', 1), p_rating,
    left(btrim(coalesce(p_comment, '')), 500), v_me.is_demo)
  on conflict (product_id, customer_id) do update
    set rating = excluded.rating, comment = excluded.comment, created_at = now();

  select owner_id, is_demo into v_owner, v_shop_demo from public.shops where id = v_product.shop_id;
  if v_me.is_demo or not v_shop_demo then
    perform private.notify(v_owner, 'New review: ' || p_rating || ' out of 5', v_product.name, '/vendor/reviews');
  end if;
end $$;

-- A customer opens a chat from a shop page, a vendor opens it from an order.
create function private.open_chat(p_shop bigint, p_order bigint) returns bigint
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
    raise exception 'This is a sample shop, so nobody can answer messages';
  end if;
  insert into public.conversations (customer_id, shop_id, customer_name, shop_name, is_demo)
  values (v_customer.id, v_shop.id, v_customer.full_name, v_shop.name, v_customer.is_demo)
  on conflict (customer_id, shop_id) do update
    set customer_name = excluded.customer_name, shop_name = excluded.shop_name
  returning id into v_id;
  return v_id;
end $$;

create function private.mark_chat_read(p_chat bigint) returns void
language sql security definer set search_path = '' as $$
  update public.conversations set
    customer_read_at = case when customer_id = private.uid() then now() else customer_read_at end,
    shop_read_at = case when shop_id = private.my_shop() then now() else shop_read_at end
  where id = p_chat and (customer_id = private.uid()
    or (shop_id = private.my_shop() and (is_demo or not private.is_demo())));
$$;

-- ---------- Public doors ----------

create function public.place_order(p_payment public.payment_method, p_note text default '') returns bigint[]
language sql security invoker set search_path = '' as $$ select private.place_order(p_payment, p_note); $$;

create function public.set_order_status(p_order bigint, p_status public.order_status) returns void
language sql security invoker set search_path = '' as $$ select private.set_order_status(p_order, p_status); $$;

create function public.set_shop_approval(p_shop bigint, p_approved boolean) returns void
language sql security invoker set search_path = '' as $$ select private.set_shop_approval(p_shop, p_approved); $$;

create function public.set_loan(p_customer uuid, p_enabled boolean, p_limit numeric) returns void
language sql security invoker set search_path = '' as $$ select private.set_loan(p_customer, p_enabled, p_limit); $$;

create function public.record_repayment(p_customer uuid, p_amount numeric) returns void
language sql security invoker set search_path = '' as $$ select private.record_repayment(p_customer, p_amount); $$;

create function public.save_review(p_product bigint, p_rating int, p_comment text default '') returns void
language sql security invoker set search_path = '' as $$ select private.save_review(p_product, p_rating, p_comment); $$;

create function public.open_chat(p_shop bigint default null, p_order bigint default null) returns bigint
language sql security invoker set search_path = '' as $$ select private.open_chat(p_shop, p_order); $$;

create function public.mark_chat_read(p_chat bigint) returns void
language sql security invoker set search_path = '' as $$ select private.mark_chat_read(p_chat); $$;

-- Saves a product and its categories together. Runs as the user, so the
-- table rules decide whether it is allowed.
create function public.save_product(
  p_id bigint, p_name text, p_description text, p_price numeric,
  p_available boolean, p_image_path text, p_categories smallint[]
) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare v_id bigint;
begin
  if coalesce(cardinality(p_categories), 0) = 0 then raise exception 'Pick at least one category'; end if;
  if p_id is null then
    insert into public.products (shop_id, name, description, price, is_available, image_path)
    values (private.my_shop(), btrim(p_name), btrim(p_description), p_price, p_available, p_image_path)
    returning id into v_id;
  else
    update public.products set name = btrim(p_name), description = btrim(p_description), price = p_price,
      is_available = p_available, image_path = p_image_path
    where id = p_id returning id into v_id;
    if v_id is null then raise exception 'Product not found' using errcode = '42501'; end if;
    delete from public.product_categories where product_id = v_id;
  end if;
  insert into public.product_categories (product_id, category_id)
  select v_id, c from (select distinct unnest(p_categories) as c) x;
  return v_id;
end $$;

-- Sales per day. The order rules decide which orders are counted.
create function public.daily_sales(p_days int default 14)
returns table (day date, orders bigint, total numeric)
language sql stable security invoker set search_path = '' as $$
  with days as (
    select generate_series(
      (now() at time zone 'Asia/Dhaka')::date - (least(greatest(p_days, 1), 90) - 1),
      (now() at time zone 'Asia/Dhaka')::date, interval '1 day')::date as day
  )
  select d.day, count(o.id), coalesce(sum(o.total), 0)
  from days d
  left join public.orders o
    on (o.created_at at time zone 'Asia/Dhaka')::date = d.day and o.status <> 'cancelled'
  group by d.day order by d.day;
$$;

-- The menu: products with their shop and category names in one row.
create view public.menu with (security_invoker = true) as
  select p.id, p.name, p.description, p.price, p.image_path, p.art, p.is_available,
    p.rating_average, p.rating_count, p.created_at,
    s.id as shop_id, s.name as shop_name, s.is_demo as is_sample, s.is_approved,
    array(
      select c.name from public.product_categories pc
      join public.categories c on c.id = pc.category_id
      where pc.product_id = p.id order by c.position
    ) as categories
  from public.products p join public.shops s on s.id = p.shop_id;
grant select on public.menu to anon, authenticated;

grant execute on function
  private.place_order(public.payment_method, text),
  private.set_order_status(bigint, public.order_status),
  private.set_shop_approval(bigint, boolean),
  private.set_loan(uuid, boolean, numeric),
  private.record_repayment(uuid, numeric),
  private.save_review(bigint, int, text),
  private.open_chat(bigint, bigint),
  private.mark_chat_read(bigint),
  public.place_order(public.payment_method, text),
  public.set_order_status(bigint, public.order_status),
  public.set_shop_approval(bigint, boolean),
  public.set_loan(uuid, boolean, numeric),
  public.record_repayment(uuid, numeric),
  public.save_review(bigint, int, text),
  public.open_chat(bigint, bigint),
  public.mark_chat_read(bigint),
  public.save_product(bigint, text, text, numeric, boolean, text, smallint[]),
  public.daily_sales(int)
  to authenticated;
