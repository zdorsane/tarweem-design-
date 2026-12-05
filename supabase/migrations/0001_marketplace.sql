-- =============================================================================
-- Takween Design — Designer Services Marketplace
-- Migration 0001: schema, row-level security, storage and order workflow.
--
-- Security model
--   * Every table has RLS enabled. The browser only ever uses the anon key.
--   * Reads are filtered by RLS (designers see their own services/orders,
--     clients their own orders, admins everything).
--   * Every state change of an order goes through a SECURITY DEFINER function
--     below, which checks the caller's role AND the current status. Clients
--     and designers have no direct UPDATE right on orders or payments.
--   * Prices, commission and earnings are computed in the database from the
--     published package — never trusted from the client.
-- Payment: manual (CCP / BaridiMob / bank transfer). The client uploads a
-- proof, an admin confirms it, then the designer can start.
-- =============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- enums
create type public.user_role as enum ('client', 'designer', 'admin');
create type public.service_status as enum ('draft', 'pending', 'published', 'paused', 'rejected');
create type public.package_tier as enum ('basic', 'standard', 'premium');
create type public.order_status as enum (
  'awaiting_payment',   -- order placed, client must pay
  'payment_submitted',  -- client uploaded a payment proof, admin to verify
  'in_progress',        -- payment confirmed, designer working
  'delivered',          -- designer delivered, client to approve or request revision
  'revision_requested', -- client asked for changes
  'completed',          -- client approved (or admin closed); earnings recorded
  'cancelled',          -- cancelled before work started
  'disputed',           -- dispute opened, admin decides
  'refunded'            -- admin refunded the client
);
create type public.payment_method as enum ('ccp', 'baridimob', 'bank_transfer');
create type public.payment_status as enum ('submitted', 'confirmed', 'rejected');
create type public.file_kind as enum ('reference', 'delivery', 'payment_proof');
create type public.earning_status as enum ('pending', 'available', 'paid', 'cancelled');
create type public.dispute_status as enum ('open', 'resolved_refund', 'resolved_release');

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        public.user_role not null default 'client',
  full_name   text not null default '' check (char_length(full_name) <= 120),
  avatar_url  text,
  headline    text check (char_length(headline) <= 160),
  bio         text check (char_length(bio) <= 2000),
  locale      text not null default 'fr' check (locale in ('fr', 'ar')),
  is_suspended boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Private contact data, visible only to the user and admins.
create table public.profile_private (
  id     uuid primary key references public.profiles (id) on delete cascade,
  phone  text check (char_length(phone) <= 30),
  payout_details text check (char_length(payout_details) <= 500) -- CCP/RIP for designer payouts
);

-- Is the current user an admin? (security definer avoids RLS recursion)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and not is_suspended);
$$;

create or replace function public.current_role_is(r public.user_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = r and not is_suspended);
$$;

-- New auth user -> profile. Open signup: users may choose client or designer, never admin.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  wanted text := coalesce(new.raw_user_meta_data ->> 'role', 'client');
begin
  insert into public.profiles (id, role, full_name, locale)
  values (
    new.id,
    case when wanted = 'designer' then 'designer'::public.user_role else 'client'::public.user_role end,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    case when new.raw_user_meta_data ->> 'locale' = 'ar' then 'ar' else 'fr' end
  );
  insert into public.profile_private (id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Only admins may change role / suspension.
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (new.role is distinct from old.role or new.is_suspended is distinct from old.is_suspended)
     and not public.is_admin() then
    raise exception 'Not allowed to change role or suspension';
  end if;
  return new;
end $$;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ---------------------------------------------------------------- settings
create table public.platform_settings (
  id                 boolean primary key default true check (id), -- singleton
  commission_rate    numeric(5,4) not null default 0.15 check (commission_rate >= 0 and commission_rate < 1),
  moderation_enabled boolean not null default true,
  ccp_account        text, -- shown to clients for manual payment
  baridimob_rip      text,
  bank_details       text,
  updated_at         timestamptz not null default now()
);
insert into public.platform_settings (id) values (true);

-- ---------------------------------------------------------------- catalogue
create table public.categories (
  id        serial primary key,
  slug      text unique not null check (slug ~ '^[a-z0-9-]+$'),
  name_fr   text not null,
  name_ar   text not null,
  sort      int not null default 0,
  is_active boolean not null default true
);
insert into public.categories (slug, name_fr, name_ar, sort) values
  ('logo-branding',      'Logo & Branding',       'الشعار والهوية البصرية', 1),
  ('packaging',          'Packaging',             'التغليف',               2),
  ('print-advertising',  'Print & Publicité',     'الطباعة والإعلان',       3),
  ('social-media',       'Réseaux sociaux',       'تصميم مواقع التواصل',    4),
  ('ui-ux',              'UI / UX',               'واجهات المستخدم',        5),
  ('web-design',         'Web design',            'تصميم المواقع',          6);

create table public.services (
  id               uuid primary key default gen_random_uuid(),
  designer_id      uuid not null references public.profiles (id) on delete cascade,
  category_id      int not null references public.categories (id),
  title            text not null check (char_length(title) between 10 and 100),
  description      text not null check (char_length(description) between 50 and 5000),
  cover_path       text,
  status           public.service_status not null default 'draft',
  rejection_reason text,
  approved_at      timestamptz, -- set once by an admin; allows pause/resume without re-review
  views            int not null default 0,
  orders_count     int not null default 0,
  rating_avg       numeric(3,2) not null default 0,
  rating_count     int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  published_at     timestamptz,
  search           tsvector generated always as (
    to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, ''))
  ) stored
);
create index services_status_idx on public.services (status, published_at desc);
create index services_designer_idx on public.services (designer_id);
create index services_search_idx on public.services using gin (search);

create table public.service_packages (
  id            uuid primary key default gen_random_uuid(),
  service_id    uuid not null references public.services (id) on delete cascade,
  tier          public.package_tier not null,
  name          text not null check (char_length(name) between 2 and 60),
  description   text not null default '' check (char_length(description) <= 600),
  price_dzd     int not null check (price_dzd between 500 and 10000000),
  delivery_days int not null check (delivery_days between 1 and 90),
  revisions     int not null check (revisions between 0 and 20),
  unique (service_id, tier)
);

create table public.service_extras (
  id         uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services (id) on delete cascade,
  title      text not null check (char_length(title) between 2 and 80),
  price_dzd  int not null check (price_dzd between 0 and 10000000),
  extra_days int not null default 0 check (extra_days between 0 and 60)
);

create table public.service_media (
  id         uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services (id) on delete cascade,
  path       text not null,
  sort       int not null default 0
);

-- Designer workflow rules on services (admins bypass).
create or replace function public.guard_service_update() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  moderation boolean := (select moderation_enabled from public.platform_settings);
begin
  new.updated_at := now();
  if public.is_admin() then
    if new.status = 'published' and old.status <> 'published' then
      new.approved_at := coalesce(new.approved_at, now());
      new.published_at := now();
    end if;
    return new;
  end if;

  -- Designers never touch moderation / stats fields.
  new.approved_at := old.approved_at;
  new.rejection_reason := case when new.status = 'pending' then null else old.rejection_reason end;
  new.views := old.views; new.orders_count := old.orders_count;
  new.rating_avg := old.rating_avg; new.rating_count := old.rating_count;
  new.designer_id := old.designer_id;

  if new.status is distinct from old.status then
    if new.status = 'pending' and old.status in ('draft', 'rejected', 'paused', 'published') then
      -- submitting (or re-submitting after edits). Without moderation it goes live directly.
      if not moderation then
        new.status := 'published'; new.approved_at := coalesce(old.approved_at, now()); new.published_at := now();
      end if;
    elsif new.status = 'paused' and old.status = 'published' then
      null;
    elsif new.status = 'published' and old.status = 'paused' and old.approved_at is not null then
      new.published_at := now();
    elsif new.status = 'draft' and old.status in ('pending', 'rejected') then
      null;
    else
      raise exception 'Invalid service status change % -> %', old.status, new.status;
    end if;
  elsif old.status = 'published' and moderation
        and (new.title is distinct from old.title or new.description is distinct from old.description) then
    -- substantive edit of a live service goes back to review
    new.status := 'pending';
  end if;
  return new;
end $$;
create trigger services_guard before update on public.services
  for each row execute function public.guard_service_update();

create or replace function public.guard_service_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    if not public.current_role_is('designer') then raise exception 'Only designers can create services'; end if;
    new.designer_id := auth.uid();
    if new.status not in ('draft', 'pending') then new.status := 'draft'; end if;
    new.approved_at := null; new.published_at := null; new.rejection_reason := null;
    if new.status = 'pending' and not (select moderation_enabled from public.platform_settings) then
      new.status := 'published'; new.approved_at := now(); new.published_at := now();
    end if;
  end if;
  return new;
end $$;
create trigger services_guard_insert before insert on public.services
  for each row execute function public.guard_service_insert();

-- ---------------------------------------------------------------- orders
create sequence public.order_number_seq start 1001;

create table public.orders (
  id                 uuid primary key default gen_random_uuid(),
  number             int not null unique default nextval('public.order_number_seq'),
  service_id         uuid not null references public.services (id) on delete restrict,
  package_id         uuid references public.service_packages (id) on delete set null,
  client_id          uuid not null references public.profiles (id) on delete restrict,
  designer_id        uuid not null references public.profiles (id) on delete restrict,
  -- snapshot at order time (packages can change later)
  service_title      text not null,
  package_name       text not null,
  price_dzd          int not null,
  extras_dzd         int not null default 0,
  total_dzd          int not null,
  commission_rate    numeric(5,4) not null,
  commission_dzd     int not null,
  designer_earning_dzd int not null,
  delivery_days      int not null,
  revisions_allowed  int not null,
  revisions_used     int not null default 0,
  requirements       text not null check (char_length(requirements) between 20 and 5000),
  status             public.order_status not null default 'awaiting_payment',
  due_at             timestamptz,
  created_at         timestamptz not null default now(),
  paid_at            timestamptz,
  delivered_at       timestamptz,
  completed_at       timestamptz,
  cancelled_at       timestamptz,
  check (client_id <> designer_id)
);
create index orders_client_idx on public.orders (client_id, created_at desc);
create index orders_designer_idx on public.orders (designer_id, created_at desc);
create index orders_status_idx on public.orders (status);

create table public.order_extras (
  order_id  uuid not null references public.orders (id) on delete cascade,
  extra_id  uuid references public.service_extras (id) on delete set null,
  title     text not null,
  price_dzd int not null,
  extra_days int not null default 0
);

create table public.deliveries (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders (id) on delete cascade,
  message    text not null check (char_length(message) between 1 and 3000),
  created_at timestamptz not null default now()
);

create table public.revision_requests (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders (id) on delete cascade,
  message    text not null check (char_length(message) between 10 and 3000),
  created_at timestamptz not null default now()
);

create table public.order_files (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders (id) on delete cascade,
  uploaded_by uuid not null references public.profiles (id),
  kind        public.file_kind not null,
  delivery_id uuid references public.deliveries (id) on delete cascade,
  path        text not null, -- object path in the private "order-files" bucket
  name        text not null,
  size_bytes  int not null check (size_bytes > 0 and size_bytes <= 52428800),
  created_at  timestamptz not null default now()
);

create table public.payments (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders (id) on delete cascade,
  method      public.payment_method not null,
  amount_dzd  int not null,
  reference   text check (char_length(reference) <= 120),
  proof_file_id uuid references public.order_files (id),
  status      public.payment_status not null default 'submitted',
  admin_note  text,
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  created_at  timestamptz not null default now()
);

create table public.reviews (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null unique references public.orders (id) on delete cascade,
  service_id  uuid not null references public.services (id) on delete cascade,
  client_id   uuid not null references public.profiles (id),
  designer_id uuid not null references public.profiles (id),
  rating      int not null check (rating between 1 and 5),
  comment     text check (char_length(comment) <= 2000),
  created_at  timestamptz not null default now()
);

create table public.earnings (
  id          uuid primary key default gen_random_uuid(),
  designer_id uuid not null references public.profiles (id),
  order_id    uuid not null unique references public.orders (id),
  amount_dzd  int not null,
  status      public.earning_status not null default 'available',
  payout_id   uuid,
  created_at  timestamptz not null default now()
);

create table public.payouts (
  id          uuid primary key default gen_random_uuid(),
  designer_id uuid not null references public.profiles (id),
  amount_dzd  int not null check (amount_dzd > 0),
  reference   text,
  created_by  uuid references public.profiles (id),
  created_at  timestamptz not null default now()
);
alter table public.earnings add constraint earnings_payout_fk foreign key (payout_id) references public.payouts (id);

create table public.disputes (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders (id) on delete cascade,
  opened_by   uuid not null references public.profiles (id),
  reason      text not null check (char_length(reason) between 10 and 3000),
  status      public.dispute_status not null default 'open',
  resolution  text,
  previous_status public.order_status not null,
  resolved_by uuid references public.profiles (id),
  created_at  timestamptz not null default now(),
  resolved_at timestamptz
);

-- ---------------------------------------------------------------- messaging
create table public.conversations (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.profiles (id) on delete cascade,
  designer_id uuid not null references public.profiles (id) on delete cascade,
  service_id  uuid references public.services (id) on delete set null,
  order_id    uuid unique references public.orders (id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  check (client_id <> designer_id)
);
create unique index conversations_pair_service_idx
  on public.conversations (client_id, designer_id, coalesce(service_id, '00000000-0000-0000-0000-000000000000'::uuid))
  where order_id is null;

create table public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id       uuid not null references public.profiles (id),
  body            text not null check (char_length(body) between 1 and 4000),
  read_at         timestamptz,
  created_at      timestamptz not null default now()
);
create index messages_conv_idx on public.messages (conversation_id, created_at);

-- ---------------------------------------------------------------- notifications
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  type       text not null, -- new_order, payment_confirmed, payment_rejected, new_message, delivered,
                            -- revision_requested, order_completed, service_approved, service_rejected, ...
  data       jsonb not null default '{}',
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

create or replace function public.notify(uid uuid, kind text, payload jsonb) returns void
language sql security definer set search_path = public as $$
  insert into public.notifications (user_id, type, data) values (uid, kind, coalesce(payload, '{}'::jsonb));
$$;
revoke execute on function public.notify(uuid, text, jsonb) from public, anon, authenticated;

-- Service moderation notifications
create or replace function public.on_service_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'published' and old.status = 'pending' then
      perform public.notify(new.designer_id, 'service_approved', jsonb_build_object('service_id', new.id, 'title', new.title));
    elsif new.status = 'rejected' then
      perform public.notify(new.designer_id, 'service_rejected', jsonb_build_object('service_id', new.id, 'title', new.title, 'reason', new.rejection_reason));
    end if;
  end if;
  return new;
end $$;
create trigger services_status_notify after update on public.services
  for each row execute function public.on_service_status();

-- New message notification + conversation ordering
create or replace function public.on_new_message() returns trigger
language plpgsql security definer set search_path = public as $$
declare c public.conversations;
begin
  select * into c from public.conversations where id = new.conversation_id;
  update public.conversations set last_message_at = new.created_at where id = c.id;
  perform public.notify(
    case when new.sender_id = c.client_id then c.designer_id else c.client_id end,
    'new_message', jsonb_build_object('conversation_id', c.id, 'order_id', c.order_id));
  return new;
end $$;
create trigger messages_notify after insert on public.messages
  for each row execute function public.on_new_message();

-- =============================================================================
-- Order workflow functions (the ONLY way to create or move orders)
-- =============================================================================

create or replace function public._order_for_update(oid uuid) returns public.orders
language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  select * into o from public.orders where id = oid for update;
  if not found then raise exception 'Order not found'; end if;
  return o;
end $$;
revoke execute on function public._order_for_update(uuid) from public, anon, authenticated;

-- 4-5. Client places an order on a published package.
create or replace function public.place_order(p_package_id uuid, p_extra_ids uuid[], p_requirements text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  pk public.service_packages; s public.services; v_rate numeric; v_extras int := 0; v_extra_days int := 0; v_total int; oid uuid;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  if exists (select 1 from public.profiles where id = auth.uid() and is_suspended) then raise exception 'Account suspended'; end if;
  select * into pk from public.service_packages where id = p_package_id;
  if not found then raise exception 'Package not found'; end if;
  select * into s from public.services where id = pk.service_id;
  if s.status <> 'published' then raise exception 'Service is not available'; end if;
  if s.designer_id = auth.uid() then raise exception 'You cannot order your own service'; end if;

  select coalesce(sum(e.price_dzd), 0), coalesce(sum(e.extra_days), 0) into v_extras, v_extra_days
    from public.service_extras e where e.service_id = s.id and e.id = any(coalesce(p_extra_ids, '{}'));
  v_total := pk.price_dzd + v_extras;
  select ps.commission_rate into v_rate from public.platform_settings ps;

  insert into public.orders (service_id, package_id, client_id, designer_id, service_title, package_name,
    price_dzd, extras_dzd, total_dzd, commission_rate, commission_dzd, designer_earning_dzd,
    delivery_days, revisions_allowed, requirements)
  values (s.id, pk.id, auth.uid(), s.designer_id, s.title, pk.name,
    pk.price_dzd, v_extras, v_total, v_rate, round(v_total * v_rate)::int, v_total - round(v_total * v_rate)::int,
    pk.delivery_days + v_extra_days, pk.revisions, p_requirements)
  returning id into oid;

  insert into public.order_extras (order_id, extra_id, title, price_dzd, extra_days)
    select oid, e.id, e.title, e.price_dzd, e.extra_days from public.service_extras e
    where e.service_id = s.id and e.id = any(coalesce(p_extra_ids, '{}'));

  insert into public.conversations (client_id, designer_id, service_id, order_id)
    values (auth.uid(), s.designer_id, s.id, oid);
  return oid;
end $$;

-- 6. Client submits a manual payment proof.
create or replace function public.submit_payment(p_order_id uuid, p_method public.payment_method, p_reference text, p_proof_file_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare o public.orders := public._order_for_update(p_order_id);
begin
  if o.client_id <> auth.uid() then raise exception 'Not your order'; end if;
  if o.status <> 'awaiting_payment' then raise exception 'Payment not expected in status %', o.status; end if;
  if not exists (select 1 from public.order_files f where f.id = p_proof_file_id and f.order_id = o.id and f.kind = 'payment_proof') then
    raise exception 'Payment proof missing';
  end if;
  insert into public.payments (order_id, method, amount_dzd, reference, proof_file_id)
    values (o.id, p_method, o.total_dzd, left(p_reference, 120), p_proof_file_id);
  update public.orders set status = 'payment_submitted' where id = o.id;
end $$;

-- Admin confirms or rejects the payment. Confirm -> 7-8. designer notified, work starts.
create or replace function public.review_payment(p_payment_id uuid, p_approve boolean, p_note text)
returns void language plpgsql security definer set search_path = public as $$
declare p public.payments; o public.orders;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  select * into p from public.payments where id = p_payment_id for update;
  if p.status <> 'submitted' then raise exception 'Payment already reviewed'; end if;
  o := public._order_for_update(p.order_id);
  if o.status <> 'payment_submitted' then raise exception 'Order not awaiting payment review'; end if;

  update public.payments set status = case when p_approve then 'confirmed'::public.payment_status else 'rejected'::public.payment_status end,
    admin_note = p_note, reviewed_by = auth.uid(), reviewed_at = now() where id = p.id;
  if p_approve then
    update public.orders set status = 'in_progress', paid_at = now(), due_at = now() + make_interval(days => o.delivery_days) where id = o.id;
    update public.services set orders_count = orders_count + 1 where id = o.service_id;
    perform public.notify(o.client_id, 'payment_confirmed', jsonb_build_object('order_id', o.id, 'number', o.number));
    perform public.notify(o.designer_id, 'new_order', jsonb_build_object('order_id', o.id, 'number', o.number));
  else
    update public.orders set status = 'awaiting_payment' where id = o.id;
    perform public.notify(o.client_id, 'payment_rejected', jsonb_build_object('order_id', o.id, 'number', o.number, 'note', p_note));
  end if;
end $$;

-- 9. Designer delivers (files are attached to the returned delivery id).
create or replace function public.deliver_order(p_order_id uuid, p_message text, p_file_ids uuid[])
returns uuid language plpgsql security definer set search_path = public as $$
declare o public.orders := public._order_for_update(p_order_id); did uuid;
begin
  if o.designer_id <> auth.uid() then raise exception 'Not your order'; end if;
  if o.status not in ('in_progress', 'revision_requested') then raise exception 'Cannot deliver in status %', o.status; end if;
  insert into public.deliveries (order_id, message) values (o.id, p_message) returning id into did;
  update public.order_files set delivery_id = did
    where id = any(coalesce(p_file_ids, '{}')) and order_id = o.id and kind = 'delivery' and uploaded_by = auth.uid();
  update public.orders set status = 'delivered', delivered_at = now() where id = o.id;
  perform public.notify(o.client_id, 'delivered', jsonb_build_object('order_id', o.id, 'number', o.number));
  return did;
end $$;

-- 10. Client requests a revision (within the allowed count).
create or replace function public.request_revision(p_order_id uuid, p_message text)
returns void language plpgsql security definer set search_path = public as $$
declare o public.orders := public._order_for_update(p_order_id);
begin
  if o.client_id <> auth.uid() then raise exception 'Not your order'; end if;
  if o.status <> 'delivered' then raise exception 'Nothing to revise'; end if;
  if o.revisions_used >= o.revisions_allowed then raise exception 'No revisions left'; end if;
  insert into public.revision_requests (order_id, message) values (o.id, p_message);
  update public.orders set status = 'revision_requested', revisions_used = revisions_used + 1 where id = o.id;
  perform public.notify(o.designer_id, 'revision_requested', jsonb_build_object('order_id', o.id, 'number', o.number));
end $$;

-- 11-12. Completion + earnings (shared by client approval and admin resolution).
create or replace function public._complete_order(o public.orders) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.orders set status = 'completed', completed_at = now() where id = o.id;
  insert into public.earnings (designer_id, order_id, amount_dzd) values (o.designer_id, o.id, o.designer_earning_dzd)
    on conflict (order_id) do nothing;
  perform public.notify(o.designer_id, 'order_completed', jsonb_build_object('order_id', o.id, 'number', o.number, 'earning', o.designer_earning_dzd));
  perform public.notify(o.client_id, 'order_completed', jsonb_build_object('order_id', o.id, 'number', o.number));
end $$;
revoke execute on function public._complete_order(public.orders) from public, anon, authenticated;

create or replace function public.approve_delivery(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare o public.orders := public._order_for_update(p_order_id);
begin
  if o.client_id <> auth.uid() then raise exception 'Not your order'; end if;
  if o.status <> 'delivered' then raise exception 'Order is not delivered'; end if;
  perform public._complete_order(o);
end $$;

-- Client leaves one review per completed order.
create or replace function public.leave_review(p_order_id uuid, p_rating int, p_comment text)
returns void language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  select * into o from public.orders where id = p_order_id;
  if o.client_id is distinct from auth.uid() then raise exception 'Not your order'; end if;
  if o.status <> 'completed' then raise exception 'Order not completed'; end if;
  insert into public.reviews (order_id, service_id, client_id, designer_id, rating, comment)
    values (o.id, o.service_id, o.client_id, o.designer_id, p_rating, left(p_comment, 2000));
  update public.services s set
    rating_count = r.c, rating_avg = r.a
    from (select count(*) c, round(avg(rating)::numeric, 2) a from public.reviews where service_id = o.service_id) r
    where s.id = o.service_id;
end $$;

-- Cancel before work started (client or admin).
create or replace function public.cancel_order(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare o public.orders := public._order_for_update(p_order_id);
begin
  if not (o.client_id = auth.uid() or public.is_admin()) then raise exception 'Not allowed'; end if;
  if o.status not in ('awaiting_payment', 'payment_submitted') then raise exception 'Order can no longer be cancelled'; end if;
  update public.orders set status = 'cancelled', cancelled_at = now() where id = o.id;
  perform public.notify(o.designer_id, 'order_cancelled', jsonb_build_object('order_id', o.id, 'number', o.number));
end $$;

-- Disputes: either party opens; admin resolves by refund or by releasing the payment.
create or replace function public.open_dispute(p_order_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare o public.orders := public._order_for_update(p_order_id);
begin
  if auth.uid() not in (o.client_id, o.designer_id) then raise exception 'Not your order'; end if;
  if o.status not in ('in_progress', 'delivered', 'revision_requested') then raise exception 'Cannot dispute in status %', o.status; end if;
  insert into public.disputes (order_id, opened_by, reason, previous_status) values (o.id, auth.uid(), p_reason, o.status);
  update public.orders set status = 'disputed' where id = o.id;
end $$;

create or replace function public.resolve_dispute(p_dispute_id uuid, p_refund boolean, p_resolution text)
returns void language plpgsql security definer set search_path = public as $$
declare d public.disputes; o public.orders;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  select * into d from public.disputes where id = p_dispute_id for update;
  if d.status <> 'open' then raise exception 'Dispute already resolved'; end if;
  o := public._order_for_update(d.order_id);
  update public.disputes set status = case when p_refund then 'resolved_refund'::public.dispute_status else 'resolved_release'::public.dispute_status end,
    resolution = p_resolution, resolved_by = auth.uid(), resolved_at = now() where id = d.id;
  if p_refund then
    update public.orders set status = 'refunded' where id = o.id;
    perform public.notify(o.client_id, 'order_refunded', jsonb_build_object('order_id', o.id, 'number', o.number));
    perform public.notify(o.designer_id, 'order_refunded', jsonb_build_object('order_id', o.id, 'number', o.number));
  else
    perform public._complete_order(o);
  end if;
end $$;

-- Admin records a payout of available earnings to a designer.
create or replace function public.record_payout(p_designer_id uuid, p_reference text)
returns uuid language plpgsql security definer set search_path = public as $$
declare total int; pid uuid;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  select coalesce(sum(amount_dzd), 0) into total from public.earnings where designer_id = p_designer_id and status = 'available';
  if total <= 0 then raise exception 'Nothing to pay out'; end if;
  insert into public.payouts (designer_id, amount_dzd, reference, created_by) values (p_designer_id, total, p_reference, auth.uid()) returning id into pid;
  update public.earnings set status = 'paid', payout_id = pid where designer_id = p_designer_id and status = 'available';
  perform public.notify(p_designer_id, 'payout_sent', jsonb_build_object('payout_id', pid, 'amount', total));
  return pid;
end $$;

-- Start or reuse a pre-order conversation ("Contact designer").
create or replace function public.start_conversation(p_service_id uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare s public.services; cid uuid;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  select * into s from public.services where id = p_service_id and status = 'published';
  if not found then raise exception 'Service not available'; end if;
  if s.designer_id = auth.uid() then raise exception 'This is your service'; end if;
  select id into cid from public.conversations
    where client_id = auth.uid() and designer_id = s.designer_id and service_id = s.id and order_id is null;
  if cid is null then
    insert into public.conversations (client_id, designer_id, service_id) values (auth.uid(), s.designer_id, s.id) returning id into cid;
  end if;
  return cid;
end $$;

-- =============================================================================
-- Row-level security
-- =============================================================================
alter table public.profiles          enable row level security;
alter table public.profile_private   enable row level security;
alter table public.platform_settings enable row level security;
alter table public.categories        enable row level security;
alter table public.services          enable row level security;
alter table public.service_packages  enable row level security;
alter table public.service_extras    enable row level security;
alter table public.service_media     enable row level security;
alter table public.orders            enable row level security;
alter table public.order_extras      enable row level security;
alter table public.deliveries        enable row level security;
alter table public.revision_requests enable row level security;
alter table public.order_files       enable row level security;
alter table public.payments          enable row level security;
alter table public.reviews           enable row level security;
alter table public.earnings          enable row level security;
alter table public.payouts           enable row level security;
alter table public.disputes          enable row level security;
alter table public.conversations     enable row level security;
alter table public.messages          enable row level security;
alter table public.notifications     enable row level security;

-- profiles: public read (names, avatars, bios), self update, admin all
create policy profiles_read on public.profiles for select using (true);
create policy profiles_self_update on public.profiles for update using (id = auth.uid() or public.is_admin());

create policy private_self on public.profile_private for select using (id = auth.uid() or public.is_admin());
create policy private_self_update on public.profile_private for update using (id = auth.uid() or public.is_admin());

-- settings: anyone can read payment instructions / rates; admin writes
create policy settings_read on public.platform_settings for select using (true);
create policy settings_admin on public.platform_settings for update using (public.is_admin());

-- categories
create policy categories_read on public.categories for select using (is_active or public.is_admin());
create policy categories_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());

-- services: public sees published; owner sees own; admin sees all
create policy services_read on public.services for select
  using (status = 'published' or designer_id = auth.uid() or public.is_admin());
create policy services_insert on public.services for insert
  with check (public.current_role_is('designer') or public.is_admin());
create policy services_update on public.services for update
  using (designer_id = auth.uid() or public.is_admin());
create policy services_delete on public.services for delete
  using ((designer_id = auth.uid() and not exists (select 1 from public.orders o where o.service_id = services.id)) or public.is_admin());

-- packages / extras / media follow their service
create policy packages_read on public.service_packages for select
  using (exists (select 1 from public.services s where s.id = service_id and (s.status = 'published' or s.designer_id = auth.uid() or public.is_admin())));
create policy packages_write on public.service_packages for all
  using (exists (select 1 from public.services s where s.id = service_id and (s.designer_id = auth.uid() or public.is_admin())))
  with check (exists (select 1 from public.services s where s.id = service_id and (s.designer_id = auth.uid() or public.is_admin())));
create policy extras_read on public.service_extras for select
  using (exists (select 1 from public.services s where s.id = service_id and (s.status = 'published' or s.designer_id = auth.uid() or public.is_admin())));
create policy extras_write on public.service_extras for all
  using (exists (select 1 from public.services s where s.id = service_id and (s.designer_id = auth.uid() or public.is_admin())))
  with check (exists (select 1 from public.services s where s.id = service_id and (s.designer_id = auth.uid() or public.is_admin())));
create policy media_read on public.service_media for select
  using (exists (select 1 from public.services s where s.id = service_id and (s.status = 'published' or s.designer_id = auth.uid() or public.is_admin())));
create policy media_write on public.service_media for all
  using (exists (select 1 from public.services s where s.id = service_id and (s.designer_id = auth.uid() or public.is_admin())))
  with check (exists (select 1 from public.services s where s.id = service_id and (s.designer_id = auth.uid() or public.is_admin())));

-- orders and their children: only the two parties and admins can READ. No direct writes.
create policy orders_read on public.orders for select
  using (client_id = auth.uid() or designer_id = auth.uid() or public.is_admin());

create or replace function public.can_see_order(oid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.orders o where o.id = oid
    and (o.client_id = auth.uid() or o.designer_id = auth.uid() or public.is_admin()));
$$;

create policy order_extras_read on public.order_extras for select using (public.can_see_order(order_id));
create policy deliveries_read on public.deliveries for select using (public.can_see_order(order_id));
create policy revisions_read on public.revision_requests for select using (public.can_see_order(order_id));
create policy payments_read on public.payments for select using (public.can_see_order(order_id));
create policy disputes_read on public.disputes for select using (public.can_see_order(order_id));

-- order files: parties read; uploader inserts files of the kind matching their role
create policy order_files_read on public.order_files for select using (public.can_see_order(order_id));
create policy order_files_insert on public.order_files for insert with check (
  uploaded_by = auth.uid() and exists (
    select 1 from public.orders o where o.id = order_id and (
      (kind in ('reference', 'payment_proof') and o.client_id = auth.uid()) or
      (kind = 'delivery' and o.designer_id = auth.uid() and o.status in ('in_progress', 'revision_requested'))
    )
  )
);

create policy reviews_read on public.reviews for select using (true);

create policy earnings_read on public.earnings for select using (designer_id = auth.uid() or public.is_admin());
create policy payouts_read on public.payouts for select using (designer_id = auth.uid() or public.is_admin());

-- messaging
create policy conversations_read on public.conversations for select
  using (client_id = auth.uid() or designer_id = auth.uid() or public.is_admin());
create policy messages_read on public.messages for select using (
  exists (select 1 from public.conversations c where c.id = conversation_id
    and (c.client_id = auth.uid() or c.designer_id = auth.uid() or public.is_admin())));
create policy messages_insert on public.messages for insert with check (
  sender_id = auth.uid() and exists (select 1 from public.conversations c where c.id = conversation_id
    and (c.client_id = auth.uid() or c.designer_id = auth.uid())));
create policy messages_mark_read on public.messages for update using (
  sender_id <> auth.uid() and exists (select 1 from public.conversations c where c.id = conversation_id
    and (c.client_id = auth.uid() or c.designer_id = auth.uid())));

-- notifications: own only
create policy notifications_read on public.notifications for select using (user_id = auth.uid());
create policy notifications_mark_read on public.notifications for update using (user_id = auth.uid());

-- =============================================================================
-- Storage buckets
--   service-media : public (cover + gallery). Path: <designer_id>/<service_id>/<file>
--   order-files   : private. Path: <order_id>/<file>. Signed URLs only.
--   avatars       : public. Path: <user_id>/<file>
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('service-media', 'service-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('order-files', 'order-files', false, 52428800, null)
on conflict (id) do nothing;

create policy "service media public read" on storage.objects for select using (bucket_id = 'service-media');
create policy "service media designer write" on storage.objects for insert to authenticated
  with check (bucket_id = 'service-media' and (storage.foldername(name))[1] = auth.uid()::text and public.current_role_is('designer'));
create policy "service media designer delete" on storage.objects for delete to authenticated
  using (bucket_id = 'service-media' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars public read" on storage.objects for select using (bucket_id = 'avatars');
create policy "avatars self write" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "order files parties read" on storage.objects for select to authenticated
  using (bucket_id = 'order-files' and public.can_see_order(((storage.foldername(name))[1])::uuid));
create policy "order files parties write" on storage.objects for insert to authenticated
  with check (bucket_id = 'order-files' and exists (
    select 1 from public.orders o where o.id = ((storage.foldername(name))[1])::uuid
      and (o.client_id = auth.uid() or o.designer_id = auth.uid())));

-- Column-level limits: "mark as read" may only touch read_at.
revoke update on public.messages from anon, authenticated;
grant update (read_at) on public.messages to authenticated;
revoke update on public.notifications from anon, authenticated;
grant update (read_at) on public.notifications to authenticated;
-- Orders, payments, earnings, etc. are never written directly by clients.
revoke insert, update, delete on public.orders, public.payments, public.earnings, public.payouts,
  public.deliveries, public.revision_requests, public.reviews, public.disputes, public.order_extras,
  public.conversations, public.notifications from anon, authenticated;
grant update (read_at) on public.notifications to authenticated;
