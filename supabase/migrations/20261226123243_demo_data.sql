-- The demo world: fake people, shops, orders, chats and loans.
-- Every name, email and phone number here is made up.
-- private.reset_demo() puts it all back, and runs every night.

create extension if not exists pg_cron with schema pg_catalog;

create table private.demo_people (
  id uuid primary key,
  role public.user_role not null,
  full_name text not null,
  email text not null,
  phone text not null,
  loan_limit numeric not null default 0,
  joined_days_ago int not null
);
insert into private.demo_people values
  ('d0000000-0000-4000-8000-000000000001', 'admin',    'Farhana Karim',   'demo.admin@example.com',    '01000000001', 0, 120),
  ('d0000000-0000-4000-8000-000000000002', 'vendor',   'Kamal Hossain',   'demo.vendor@example.com',   '01000000002', 0, 110),
  ('d0000000-0000-4000-8000-000000000003', 'customer', 'Nusrat Jahan',    'demo.customer@example.com', '01000000003', 1000, 90),
  ('d0000000-0000-4000-8000-000000000004', 'vendor',   'Salma Begum',     'salma@example.com',         '01000000004', 0, 105),
  ('d0000000-0000-4000-8000-000000000005', 'vendor',   'Rafiq Uddin',     'rafiq@example.com',         '01000000005', 0, 98),
  ('d0000000-0000-4000-8000-000000000006', 'vendor',   'Mitu Akter',      'mitu@example.com',          '01000000006', 0, 80),
  ('d0000000-0000-4000-8000-000000000007', 'vendor',   'Jamal Mia',       'jamal@example.com',         '01000000007', 0, 1),
  ('d0000000-0000-4000-8000-000000000011', 'customer', 'Tanvir Ahmed',    'tanvir@example.com',        '01000000011', 1500, 85),
  ('d0000000-0000-4000-8000-000000000012', 'customer', 'Sadia Islam',     'sadia@example.com',         '01000000012', 800, 71),
  ('d0000000-0000-4000-8000-000000000013', 'customer', 'Arif Rahman',     'arif@example.com',          '01000000013', 0, 60),
  ('d0000000-0000-4000-8000-000000000014', 'customer', 'Lamia Chowdhury', 'lamia@example.com',         '01000000014', 0, 44),
  ('d0000000-0000-4000-8000-000000000015', 'customer', 'Imran Kabir',     'imran@example.com',         '01000000015', 0, 32),
  ('d0000000-0000-4000-8000-000000000016', 'customer', 'Priya Das',       'priya@example.com',         '01000000016', 0, 19),
  ('d0000000-0000-4000-8000-000000000017', 'customer', 'Shuvo Roy',       'shuvo@example.com',         '01000000017', 0, 6);

create table private.demo_shops (
  owner_id uuid primary key references private.demo_people (id),
  name text not null, description text not null, is_approved boolean not null
);
insert into private.demo_shops values
  ('d0000000-0000-4000-8000-000000000002', 'Bhaat Ghor', 'Rice, curry and bhorta, cooked fresh every morning.', true),
  ('d0000000-0000-4000-8000-000000000004', 'Wok Corner', 'Noodles, fried rice and hot soup from one very busy wok.', true),
  ('d0000000-0000-4000-8000-000000000005', 'Bun & Fry', 'Burgers, fries and wraps for the gap between two classes.', true),
  ('d0000000-0000-4000-8000-000000000006', 'Shake Stop', 'Cold drinks, tea and something sweet after lunch.', true),
  ('d0000000-0000-4000-8000-000000000007', 'Pitha Cart', 'Winter pitha, made to order.', false);

create table private.demo_products (
  seed_key text primary key, owner_id uuid not null references private.demo_shops (owner_id),
  name text not null, description text not null, price numeric not null,
  art text not null, categories text[] not null, is_available boolean not null default true
);
insert into private.demo_products values
  ('kacchi',   'd0000000-0000-4000-8000-000000000002', 'Kacchi Biryani', 'Slow-cooked mutton and potato under fragrant rice, with a boiled egg.', 220, 'biryani', '{Lunch,Bengali}'),
  ('khichuri', 'd0000000-0000-4000-8000-000000000002', 'Beef Khichuri', 'Soft yellow khichuri with beef curry. Best on a rainy day.', 130, 'khichuri', '{Lunch,Bengali}'),
  ('thali',    'd0000000-0000-4000-8000-000000000002', 'Rice Thali', 'Plain rice, dal, chicken curry, bhorta and salad on one plate.', 110, 'thali', '{Lunch,Bengali}'),
  ('hilsa',    'd0000000-0000-4000-8000-000000000002', 'Fried Hilsa with Rice', 'A crisp piece of hilsa, fried onion and green chilli.', 180, 'fish', '{Lunch,Bengali}'),
  ('paratha',  'd0000000-0000-4000-8000-000000000002', 'Paratha and Egg', 'Two flaky parathas with a fried egg.', 50, 'paratha', '{Breakfast,Bengali}'),
  ('singara',  'd0000000-0000-4000-8000-000000000002', 'Singara', 'Three crisp potato singaras with sauce.', 30, 'singara', '{Snacks,Bengali}'),
  ('chowmein', 'd0000000-0000-4000-8000-000000000004', 'Chicken Chow Mein', 'Stir-fried noodles with chicken, carrot and spring onion.', 140, 'noodles', '{Lunch,Chinese}'),
  ('friedrice','d0000000-0000-4000-8000-000000000004', 'Egg Fried Rice', 'Wok-tossed rice with egg, peas and carrot.', 120, 'fried-rice', '{Lunch,Chinese}'),
  ('soup',     'd0000000-0000-4000-8000-000000000004', 'Thai Soup', 'Hot, sour and creamy, with prawn and mushroom.', 110, 'soup', '{Snacks,Chinese}'),
  ('wonton',   'd0000000-0000-4000-8000-000000000004', 'Fried Wonton', 'Six crunchy wontons filled with chicken.', 80, 'wonton', '{Snacks,Chinese}'),
  ('burger',   'd0000000-0000-4000-8000-000000000005', 'Chicken Burger', 'Crispy chicken, lettuce and our own spicy mayo.', 120, 'burger', '{Snacks,"Fast Food"}'),
  ('fries',    'd0000000-0000-4000-8000-000000000005', 'French Fries', 'A big box of fries with ketchup.', 70, 'fries', '{Snacks,"Fast Food"}'),
  ('pizza',    'd0000000-0000-4000-8000-000000000005', 'Mini Pizza', 'A personal pizza with chicken sausage and extra cheese.', 160, 'pizza', '{Snacks,"Fast Food"}'),
  ('roll',     'd0000000-0000-4000-8000-000000000005', 'Chicken Roll', 'Grilled chicken, onion and cucumber in a soft paratha.', 60, 'roll', '{Breakfast,Snacks,"Fast Food"}'),
  ('cha',      'd0000000-0000-4000-8000-000000000006', 'Milk Tea', 'Strong dudh cha. The real reason people come to class.', 20, 'tea', '{Breakfast,Beverages}'),
  ('coffee',   'd0000000-0000-4000-8000-000000000006', 'Cold Coffee', 'Iced coffee blended with milk and ice cream.', 90, 'coffee', '{Beverages}'),
  ('lemonade', 'd0000000-0000-4000-8000-000000000006', 'Lemon Mint', 'Fresh lemon, mint and a lot of ice.', 50, 'lemonade', '{Beverages}'),
  ('lassi',    'd0000000-0000-4000-8000-000000000006', 'Mango Lassi', 'Thick yoghurt and ripe mango.', 80, 'lassi', '{Dessert,Beverages}'),
  ('doi',      'd0000000-0000-4000-8000-000000000006', 'Mishti Doi', 'Sweet yoghurt set in a small clay pot.', 45, 'doi', '{Dessert,Bengali}'),
  ('roshogolla','d0000000-0000-4000-8000-000000000006', 'Roshogolla', 'Three soft roshogollas in light syrup.', 60, 'roshogolla', '{Dessert,Bengali}');
update private.demo_products set is_available = false where seed_key = 'roll';

create table private.demo_comments (id int primary key, rating int not null, comment text not null);
insert into private.demo_comments values
  (0, 5, 'Worth the walk from the other building.'), (1, 4, 'Good portion for the price.'),
  (2, 5, 'My go-to between classes.'), (3, 3, 'Tasty, but it was a bit cold today.'),
  (4, 4, 'Quick and fresh.'), (5, 5, 'Tastes like home.'), (6, 4, ''), (7, 5, 'Order early, it runs out fast.');

-- Creates the sign-in users once. Only the three demo accounts get a password,
-- and only its bcrypt hash is passed in.
create function private.create_demo_users(p_password_hash text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  )
  select '00000000-0000-0000-0000-000000000000', d.id, 'authenticated', 'authenticated', d.email,
    case when d.email like 'demo.%' then p_password_hash else '' end, now(),
    jsonb_build_object('provider', 'email', 'providers', array['email'], 'demo', true, 'role', d.role),
    jsonb_build_object('full_name', d.full_name, 'phone', d.phone, 'account_type', d.role),
    now(), now(), '', '', '', ''
  from private.demo_people d
  on conflict (id) do nothing;

  insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  select d.id::text, d.id, jsonb_build_object('sub', d.id::text, 'email', d.email, 'email_verified', true),
    'email', now(), now(), now()
  from private.demo_people d
  on conflict do nothing;

  perform private.reset_demo();
end $$;

create function private.reset_demo() returns void
language plpgsql security definer set search_path = '' as $$
declare
  c_customer constant uuid := 'd0000000-0000-4000-8000-000000000003';
  c_vendor constant uuid := 'd0000000-0000-4000-8000-000000000002';
  c_admin constant uuid := 'd0000000-0000-4000-8000-000000000001';
  v_people uuid[];
  v_shops bigint[];
  v_shop bigint;
  v_order bigint;
  v_chat bigint;
  v_when timestamptz;
  v_customer public.profiles;
  v_status public.order_status;
  v_payment public.payment_method;
  v_today timestamptz := date_trunc('day', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka';
  i int;
begin
  -- Clear what visitors did.
  delete from public.orders where is_demo;
  delete from public.loan_entries where is_demo;
  delete from public.conversations where is_demo;
  delete from public.reviews where is_demo;
  delete from public.cart_items where customer_id in (select id from private.demo_people);
  delete from public.favorites where customer_id in (select id from private.demo_people);
  delete from public.notifications where user_id in (select id from private.demo_people);
  delete from auth.mfa_factors where user_id in (select id from private.demo_people);

  update public.profiles p set full_name = d.full_name, phone = d.phone, avatar_path = null,
    loan_enabled = d.loan_limit > 0, loan_limit = d.loan_limit,
    created_at = now() - make_interval(days => d.joined_days_ago)
  from private.demo_people d where p.id = d.id;

  update public.shops s set name = d.name, description = d.description, is_approved = d.is_approved, logo_path = null
  from private.demo_shops d where s.owner_id = d.owner_id;

  -- Sample products keep their ids, so reviews and orders of real people stay.
  delete from public.products p using public.shops s
  where s.id = p.shop_id and s.is_demo and p.seed_key is null;

  insert into public.products (shop_id, name, description, price, art, is_available, seed_key)
  select s.id, d.name, d.description, d.price, d.art, d.is_available, d.seed_key
  from private.demo_products d join public.shops s on s.owner_id = d.owner_id
  on conflict (seed_key) do update set shop_id = excluded.shop_id, name = excluded.name,
    description = excluded.description, price = excluded.price, art = excluded.art,
    is_available = excluded.is_available, image_path = null;

  delete from public.product_categories pc using public.products p
  where p.id = pc.product_id and p.seed_key is not null;
  insert into public.product_categories (product_id, category_id)
  select p.id, c.id from private.demo_products d
  join public.products p on p.seed_key = d.seed_key
  join public.categories c on c.name = any (d.categories);

  -- Two weeks of finished orders, then a few that are still open.
  select array_agg(id order by id) into v_people from private.demo_people where role = 'customer';
  select array_agg(id order by owner_id) into v_shops from public.shops where is_demo and is_approved;

  for i in 1..96 loop
    v_shop := v_shops[1 + (i * 3 + i / 5) % array_length(v_shops, 1)];
    if i % 3 = 0 then v_shop := v_shops[1]; end if;
    select * into v_customer from public.profiles where id = v_people[1 + (i * 5 + i / 7) % array_length(v_people, 1)];
    if i <= 88 then
      v_when := v_today - make_interval(days => 1 + (i * 5 + i / 13) % 13) + make_interval(mins => 510 + (i * 53) % 600);
      v_status := case when i % 14 = 0 then 'cancelled' else 'collected' end;
    else
      v_when := now() - make_interval(mins => (97 - i) * 7);
      v_status := (array['ready', 'preparing', 'preparing', 'placed'])[1 + (i - 89) / 2];
      v_shop := case when i % 2 = 1 then v_shops[1] else v_shops[2 + i % 3] end;
      if i in (91, 94) then select * into v_customer from public.profiles where id = c_customer; end if;
    end if;
    v_payment := case when v_customer.loan_enabled and i % 4 = 1 and v_status <> 'cancelled' then 'loan' else 'cash' end;

    insert into public.orders (customer_id, shop_id, customer_name, customer_phone, shop_name, status, payment, total, note, is_demo, created_at, updated_at)
    select v_customer.id, s.id, v_customer.full_name, v_customer.phone, s.name, v_status, v_payment, 1,
      case when i % 9 = 0 then 'Less spicy, please' else '' end, true, v_when, least(v_when + interval '20 minutes', now())
    from public.shops s where s.id = v_shop
    returning id into v_order;

    insert into public.order_items (order_id, product_id, name, price, quantity)
    select v_order, x.id, x.name, x.price, 1 + (i + x.n) % 2
    from (
      select p.id, p.name, p.price, row_number() over (order by p.id) as n, count(*) over () as total
      from public.products p where p.shop_id = v_shop and p.is_available
    ) x
    where x.n = 1 + i % x.total or (i % 2 = 0 and x.n = 1 + (i + 2) % x.total);

    update public.orders set total = (select sum(price * quantity) from public.order_items where order_id = v_order)
    where id = v_order;

    if v_payment = 'loan' then
      insert into public.loan_entries (customer_id, order_id, kind, amount, is_demo, created_at)
      select v_customer.id, v_order, 'order', total, true, v_when from public.orders where id = v_order;
    end if;
  end loop;

  -- Pay back older loans so that everyone is under their limit.
  insert into public.loan_entries (customer_id, kind, amount, is_demo, created_at)
  select b.customer_id, 'repayment', -(b.balance - round(p.loan_limit * 0.4)), true, now() - interval '30 hours'
  from (select customer_id, sum(amount) as balance from public.loan_entries where is_demo group by customer_id) b
  join public.profiles p on p.id = b.customer_id
  where b.balance > round(p.loan_limit * 0.4);

  -- Reviews by people who really collected that food.
  insert into public.reviews (product_id, shop_id, customer_id, author_name, rating, comment, is_demo, created_at)
  select x.product_id, x.shop_id, x.customer_id, split_part(x.customer_name, ' ', 1), c.rating, c.comment, true, x.at
  from (
    select i.product_id, o.shop_id, o.customer_id, o.customer_name, max(o.updated_at) as at,
      row_number() over (order by i.product_id, o.customer_id) as n
    from public.orders o join public.order_items i on i.order_id = o.id
    where o.is_demo and o.status = 'collected'
    group by i.product_id, o.shop_id, o.customer_id, o.customer_name
  ) x
  join private.demo_comments c on c.id = x.n % 8
  where x.n % 4 <> 3;

  insert into public.favorites (customer_id, product_id)
  select c_customer, id from public.products where seed_key in ('kacchi', 'cha', 'burger', 'roshogolla');
  insert into public.cart_items (customer_id, product_id, quantity)
  select c_customer, id, case seed_key when 'cha' then 2 else 1 end
  from public.products where seed_key in ('chowmein', 'cha');

  -- Chats
  insert into public.conversations (customer_id, shop_id, customer_name, shop_name, is_demo)
  select c_customer, s.id, 'Nusrat Jahan', s.name, true from public.shops s where s.owner_id = c_vendor
  returning id into v_chat;
  insert into public.messages (conversation_id, sender_id, body, created_at) values
    (v_chat, c_customer, 'Hi! Is the kacchi still available today?', now() - interval '52 minutes'),
    (v_chat, c_vendor, 'Yes, we have about ten plates left.', now() - interval '50 minutes'),
    (v_chat, c_customer, 'Great, please keep one for me. I am coming after class.', now() - interval '47 minutes'),
    (v_chat, c_vendor, 'Done. Just place the order so I can see your number.', now() - interval '45 minutes');

  insert into public.conversations (customer_id, shop_id, customer_name, shop_name, is_demo)
  select p.id, s.id, p.full_name, s.name, true from public.shops s, public.profiles p
  where s.owner_id = c_vendor and p.id = v_people[2]
  returning id into v_chat;
  insert into public.messages (conversation_id, sender_id, body, created_at)
  values (v_chat, v_people[2], 'Can I get the khichuri without beef?', now() - interval '12 minutes');
  update public.conversations set shop_read_at = now() - interval '1 day' where id = v_chat;

  -- Notifications, in place of the ones made while filling the tables.
  delete from public.notifications where user_id in (select id from private.demo_people);
  insert into public.notifications (user_id, title, body, href, created_at)
  select c_vendor, 'New order #' || id, private.taka(total), '/vendor/orders', created_at
  from public.orders where is_demo and status = 'placed' and shop_id = v_shops[1];
  insert into public.notifications (user_id, title, body, href, created_at)
  select c_customer, case status when 'ready' then 'Ready to collect' else 'Your food is being made' end,
    'Order #' || id || ' from ' || shop_name, '/orders/' || id, updated_at
  from public.orders where customer_id = c_customer and status in ('ready', 'preparing');
  insert into public.notifications (user_id, title, body, href, created_at) values
    (c_customer, 'You can eat now and pay later', 'Your limit is ৳1000', '/loan', now() - interval '2 days'),
    (c_admin, 'New shop to approve', 'Pitha Cart', '/admin/vendors', now() - interval '3 hours');
end $$;

-- 3:00 at night in Dhaka.
select cron.schedule('reset-demo', '0 21 * * *', 'select private.reset_demo()');
