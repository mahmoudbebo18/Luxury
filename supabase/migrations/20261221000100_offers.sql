-- Offers and rewards (client request, 21 Dec 2026): the membership is a discount membership, like Dasman.
-- Copied from Dasman (partners, coupon batches, coupons, redemptions) and fitted to Luxury's memberships:
-- a member can use a coupon only while profile_status() is 'active'. The partner's cashier opens the
-- member's QR page (/v/:code), picks the coupon and confirms with the partner's PIN.

-- ---------------------------------------------------------------- Tables
create table public.partners (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  logo_url      text,
  pin_hash      text not null,                       -- crypt(pin, gen_salt('bf'))
  pin_version   int not null default 1,              -- bumped on PIN change, invalidates remembered devices
  is_active     boolean not null default true,
  failed_tries  int not null default 0,
  locked_until  timestamptz,
  created_at    timestamptz not null default now()
);

create table public.partner_devices (                -- "remember this device" on the cashier's phone
  token_hash    text primary key,                    -- sha256 of the token
  partner_id    uuid not null references public.partners(id) on delete cascade,
  pin_version   int not null,
  expires_at    timestamptz not null
);

create table public.coupon_batches (
  id            uuid primary key default gen_random_uuid(),
  partner_id    uuid not null references public.partners(id),
  title         text not null,
  value_sar     numeric(10,2) not null check (value_sar > 0),
  quantity      int not null check (quantity between 1 and 5000),
  expires_at    timestamptz,
  image_url     text,
  created_at    timestamptz not null default now()
);

create table public.coupons (
  id            uuid primary key default gen_random_uuid(),
  batch_id      uuid not null references public.coupon_batches(id) on delete cascade,
  code          text unique not null default 'LCC-' || public.gen_code(6),
  member_id     uuid references public.profiles(id) on delete set null,
  status        text not null default 'available'
                check (status in ('available', 'assigned', 'redeemed', 'void')),
  assigned_at   timestamptz,
  redeemed_at   timestamptz
);
create index coupons_batch_idx on public.coupons (batch_id, status);
create index coupons_member_idx on public.coupons (member_id, status);

create table public.redemptions (
  id            uuid primary key default gen_random_uuid(),
  coupon_id     uuid not null references public.coupons(id) on delete cascade,
  partner_id    uuid not null references public.partners(id),
  member_id     uuid references public.profiles(id) on delete set null,
  redeemed_at   timestamptz not null default now(),
  voided_at     timestamptz,
  voided_by     uuid references public.profiles(id) on delete set null
);
create index redemptions_partner_idx on public.redemptions (partner_id, redeemed_at desc);
create index redemptions_coupon_idx on public.redemptions (coupon_id);
create index redemptions_member_idx on public.redemptions (member_id);

-- ---------------------------------------------------------------- RLS
alter table public.partners        enable row level security;
alter table public.partner_devices enable row level security;
alter table public.coupon_batches  enable row level security;
alter table public.coupons         enable row level security;
alter table public.redemptions     enable row level security;

create policy "own coupons or admin: read" on public.coupons for select to authenticated
  using (member_id = (select auth.uid()) or (select public.is_admin()));
create policy "admin: all" on public.partners       for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin: all" on public.coupon_batches for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin: all" on public.redemptions    for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
-- partner_devices: no policies, only reachable through security definer functions.

-- PIN hashes never leave the database, even for admins; partners change only through admin_* functions.
revoke all on public.partners, public.partner_devices from anon, authenticated;
grant select (id, name, logo_url, is_active, pin_version, failed_tries, locked_until, created_at)
  on public.partners to authenticated;
revoke all on public.coupons, public.coupon_batches, public.redemptions from anon;

-- ---------------------------------------------------------------- Admin views
create view public.admin_batches with (security_invoker = on) as
select b.*, pt.name as partner_name,
       count(c.*) filter (where c.status = 'available')::int as remaining,
       count(c.*) filter (where c.status = 'assigned')::int  as assigned,
       count(c.*) filter (where c.status = 'redeemed')::int  as redeemed
from public.coupon_batches b
join public.partners pt on pt.id = b.partner_id
left join public.coupons c on c.batch_id = b.id
group by b.id, pt.name;

create view public.admin_redemptions with (security_invoker = on) as
select r.id, r.redeemed_at, r.voided_at, r.partner_id, r.member_id, r.coupon_id,
       pt.name as partner_name, c.code as coupon_code, b.title as coupon_title, b.value_sar,
       p.full_name as member_name, public.member_label(p.member_no) as member_label,
       v.full_name as voided_by_name
from public.redemptions r
join public.partners pt on pt.id = r.partner_id
join public.coupons c on c.id = r.coupon_id
join public.coupon_batches b on b.id = c.batch_id
left join public.profiles p on p.id = r.member_id
left join public.profiles v on v.id = r.voided_by;

create view public.admin_partners with (security_invoker = on) as
select id, name, logo_url, is_active, pin_version, locked_until, created_at from public.partners;

revoke all on public.admin_batches, public.admin_redemptions, public.admin_partners from anon;
grant select on public.admin_batches, public.admin_redemptions, public.admin_partners to authenticated;

-- ---------------------------------------------------------------- Member card (QR page) with coupons
create or replace function public.get_member_card(p_code text) returns json
language plpgsql stable security definer set search_path = public as $$
declare p public.profiles; m public.memberships; company text; st text;
begin
  select * into p from public.profiles where member_code = p_code;
  if not found then return json_build_object('ok', false, 'error', 'invalid'); end if;
  m := public.current_membership(p.id);
  st := public.profile_status(p);
  if m.contract_id is not null then
    select co.card_name into company from public.contracts c join public.companies co on co.id = c.company_id
     where c.id = m.contract_id;
  end if;
  return json_build_object('ok', true, 'status', st, 'name', p.full_name,
    'member_no', public.member_label(p.member_no), 'kind', m.kind, 'company', company,
    'expires_at', coalesce(m.expires_at, (select max(expires_at) from public.memberships where holder_id = p.id)),
    'coupons', case when st <> 'active' then '[]'::json else coalesce((
      select json_agg(json_build_object('id', c.id, 'code', c.code, 'title', b.title,
        'value', b.value_sar, 'partner', pt.name, 'expires_at', b.expires_at)
        order by b.expires_at nulls last)
      from public.coupons c
      join public.coupon_batches b on b.id = c.batch_id
      join public.partners pt on pt.id = b.partner_id
      where c.member_id = p.id and c.status = 'assigned' and pt.is_active
        and (b.expires_at is null or b.expires_at > now())), '[]'::json) end);
end $$;

-- ---------------------------------------------------------------- Redeem (cashier)
create or replace function public.redeem_coupon(
  p_member_code text, p_coupon_id uuid, p_pin text default null, p_device_token text default null,
  p_remember boolean default false) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare
  m public.profiles; c public.coupons; b public.coupon_batches; p public.partners; d public.partner_devices;
  new_token text; tries_left int; authorized boolean := false; redeemed_time timestamptz := now();
begin
  select * into m from public.profiles where member_code = p_member_code;
  if not found then return json_build_object('ok', false, 'error', 'invalid_member'); end if;
  if public.profile_status(m) <> 'active' then
    return json_build_object('ok', false, 'error', 'membership_inactive'); end if;

  -- Row lock: two cashiers pressing "redeem" together get exactly one success.
  select * into c from public.coupons where id = p_coupon_id and member_id = m.id for update;
  if not found then return json_build_object('ok', false, 'error', 'coupon_unavailable'); end if;
  if c.status = 'redeemed' then return json_build_object('ok', false, 'error', 'already_redeemed'); end if;
  if c.status <> 'assigned' then return json_build_object('ok', false, 'error', 'coupon_unavailable'); end if;

  select * into b from public.coupon_batches where id = c.batch_id;
  if b.expires_at is not null and b.expires_at <= now() then
    return json_build_object('ok', false, 'error', 'coupon_expired'); end if;

  select * into p from public.partners where id = b.partner_id for update;
  if not p.is_active then return json_build_object('ok', false, 'error', 'partner_inactive'); end if;

  -- 1) Remembered device?
  if p_device_token is not null and p_device_token <> '' then
    select * into d from public.partner_devices
     where token_hash = encode(digest(p_device_token, 'sha256'), 'hex') and expires_at > now();
    if found then
      if d.partner_id <> p.id then
        return json_build_object('ok', false, 'error', 'wrong_partner', 'partner', p.name); end if;
      authorized := (d.pin_version = p.pin_version);
    end if;
  end if;

  -- 2) PIN
  if not authorized then
    if p.locked_until is not null and p.locked_until > now() then
      return json_build_object('ok', false, 'error', 'locked', 'until', p.locked_until); end if;
    if p_pin is null or p_pin = '' then
      return json_build_object('ok', false, 'error', 'pin_required', 'partner', p.name); end if;
    if p.pin_hash <> crypt(p_pin, p.pin_hash) then
      update public.partners set
        locked_until = case when failed_tries + 1 >= 5 then now() + interval '15 minutes' end,
        failed_tries = case when failed_tries + 1 >= 5 then 0 else failed_tries + 1 end
      where id = p.id
      returning case when locked_until is not null then 0 else 5 - failed_tries end into tries_left;
      if tries_left = 0 then
        return json_build_object('ok', false, 'error', 'locked', 'until', now() + interval '15 minutes'); end if;
      return json_build_object('ok', false, 'error', 'wrong_pin', 'tries_left', tries_left);
    end if;
    update public.partners set failed_tries = 0, locked_until = null where id = p.id;
    if p_remember then
      new_token := public.gen_code(32);
      insert into public.partner_devices (token_hash, partner_id, pin_version, expires_at)
      values (encode(digest(new_token, 'sha256'), 'hex'), p.id, p.pin_version, now() + interval '12 hours');
    end if;
  end if;

  -- 3) Redeem
  update public.coupons set status = 'redeemed', redeemed_at = redeemed_time where id = c.id;
  insert into public.redemptions (coupon_id, partner_id, member_id, redeemed_at)
  values (c.id, p.id, m.id, redeemed_time);
  delete from public.partner_devices where expires_at < now();
  return json_build_object('ok', true, 'partner', p.name, 'value', b.value_sar, 'title', b.title,
                           'member', m.full_name, 'at', redeemed_time, 'device_token', new_token);
end $$;

-- ---------------------------------------------------------------- Member
create or replace function public.my_coupons() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object(
      'id', c.id, 'code', c.code, 'title', b.title, 'value', b.value_sar, 'partner', p.name, 'image_url', b.image_url,
      'expires_at', b.expires_at, 'assigned_at', c.assigned_at, 'redeemed_at', c.redeemed_at,
      'state', case
        when c.status = 'redeemed' then 'used'
        when b.expires_at is not null and b.expires_at <= now() then 'expired'
        else 'available' end)
    order by c.assigned_at desc), '[]'::json)
  from public.coupons c
  join public.coupon_batches b on b.id = c.batch_id
  join public.partners p on p.id = b.partner_id
  where c.member_id = auth.uid() and c.status in ('assigned', 'redeemed');
$$;

-- ---------------------------------------------------------------- Admin
create or replace function public.admin_create_partner(p_name text, p_pin text) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare new_id uuid;
begin
  perform public.assert_admin();
  if p_pin !~ '^\d{4,8}$' then raise exception 'pin_format'; end if;
  insert into public.partners (name, pin_hash) values (trim(p_name), crypt(p_pin, gen_salt('bf')))
  returning id into new_id;
  return new_id;
end $$;

create or replace function public.admin_update_partner(p_id uuid, p_name text, p_is_active boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.assert_admin();
  update public.partners set name = trim(p_name), is_active = p_is_active where id = p_id;
end $$;

create or replace function public.admin_set_partner_pin(p_id uuid, p_pin text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public.assert_admin();
  if p_pin !~ '^\d{4,8}$' then raise exception 'pin_format'; end if;
  update public.partners
     set pin_hash = crypt(p_pin, gen_salt('bf')), pin_version = pin_version + 1,
         failed_tries = 0, locked_until = null
   where id = p_id;
  delete from public.partner_devices where partner_id = p_id;
end $$;

create or replace function public.admin_create_batch(p_partner_id uuid, p_title text, p_value numeric,
  p_quantity int, p_expires_at timestamptz) returns uuid
language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  perform public.assert_admin();
  insert into public.coupon_batches (partner_id, title, value_sar, quantity, expires_at)
  values (p_partner_id, trim(p_title), p_value, p_quantity, p_expires_at)
  returning id into new_id;
  insert into public.coupons (batch_id) select new_id from generate_series(1, p_quantity);
  return new_id;
end $$;

create or replace function public.admin_assign_coupons(p_batch_id uuid, p_member_ids uuid[]) returns int
language plpgsql security definer set search_path = public as $$
declare
  members uuid[];
  remaining int;
  b public.coupon_batches;
  partner_name text;
begin
  perform public.assert_admin();
  select array_agg(distinct x) into members from unnest(p_member_ids) x;
  if members is null then return 0; end if;

  select * into b from public.coupon_batches where id = p_batch_id for update;
  if not found then raise exception 'batch_not_found'; end if;
  if b.expires_at is not null and b.expires_at <= now() then raise exception 'batch_expired'; end if;
  select name into partner_name from public.partners where id = b.partner_id;

  select count(*) into remaining from public.coupons where batch_id = p_batch_id and status = 'available';
  if remaining < array_length(members, 1) then
    raise exception 'not_enough_coupons' using detail = remaining::text;
  end if;

  with picked as (
    select id, row_number() over () as rn from public.coupons
     where batch_id = p_batch_id and status = 'available' limit array_length(members, 1)
  ), targets as (
    select m, row_number() over () as rn from unnest(members) m
  )
  update public.coupons c set member_id = t.m, status = 'assigned', assigned_at = now()
    from picked pk join targets t using (rn)
   where c.id = pk.id;

  insert into public.email_queue (kind, member_id, to_email, to_name, lang, vars)
  select 'coupon', p.id, p.email, p.full_name, coalesce(p.lang, 'ar'),
         jsonb_build_object('coupon_title', b.title, 'coupon_value', b.value_sar::text,
                            'partner', partner_name,
                            'coupon_expires', coalesce(to_char(b.expires_at at time zone 'Asia/Riyadh', 'YYYY-MM-DD'), ''))
    from public.profiles p where p.id = any(members);

  return array_length(members, 1);
end $$;

create or replace function public.admin_void_redemption(p_redemption_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r public.redemptions;
begin
  perform public.assert_admin();
  select * into r from public.redemptions where id = p_redemption_id for update;
  if not found or r.voided_at is not null then raise exception 'not_voidable'; end if;
  update public.redemptions set voided_at = now(), voided_by = auth.uid() where id = r.id;
  update public.coupons set status = 'assigned', redeemed_at = null where id = r.coupon_id;
end $$;

revoke execute on function public.redeem_coupon(text, uuid, text, text, boolean), public.my_coupons(),
  public.admin_create_partner(text, text), public.admin_update_partner(uuid, text, boolean),
  public.admin_set_partner_pin(uuid, text), public.admin_create_batch(uuid, text, numeric, int, timestamptz),
  public.admin_assign_coupons(uuid, uuid[]), public.admin_void_redemption(uuid) from public;
grant execute on function public.get_member_card(text)                                   to anon, authenticated;
grant execute on function public.redeem_coupon(text, uuid, text, text, boolean)          to anon, authenticated;
grant execute on function public.my_coupons()                                            to authenticated;
grant execute on function public.admin_create_partner(text, text)                        to authenticated;
grant execute on function public.admin_update_partner(uuid, text, boolean)               to authenticated;
grant execute on function public.admin_set_partner_pin(uuid, text)                       to authenticated;
grant execute on function public.admin_create_batch(uuid, text, numeric, int, timestamptz) to authenticated;
grant execute on function public.admin_assign_coupons(uuid, uuid[])                      to authenticated;
grant execute on function public.admin_void_redemption(uuid)                             to authenticated;

-- ---------------------------------------------------------------- Email
insert into public.email_templates (kind, label, subject, body_html, subject_en, body_html_en) values
('coupon', 'كوبون جديد', 'لديك كوبون جديد من The Luxury Club',
 '<p>أهلًا {{name}}،</p>
<p>أضفنا إلى حسابك كوبونًا جديدًا: <strong>{{coupon_title}}</strong> بقيمة <strong>{{coupon_value}} ريال</strong> لدى <strong>{{partner}}</strong>.</p>
<p>اعرض رمز QR من بطاقتك في حسابك على الكاشير لاستخدامه.</p>
<p><a class="btn" href="{{account_url}}">عرض كوبوناتي</a></p>',
 'You have a new coupon from The Luxury Club',
 '<p>Hello {{name}},</p>
<p>We added a new coupon to your account: <strong>{{coupon_title}}</strong> worth <strong>SAR {{coupon_value}}</strong> at <strong>{{partner}}</strong>.</p>
<p>Show the QR code on your card in your account to the cashier to use it.</p>
<p><a class="btn" href="{{account_url}}">View my coupons</a></p>')
on conflict (kind) do nothing;

-- Emails that still spoke of requesting services.
update public.email_templates set
  body_html = replace(body_html, '، ولن تتمكن من طلب الخدمات حتى التجديد.', '، ولن تتمكن من استخدام الخصومات والكوبونات حتى التجديد.'),
  body_html_en = replace(body_html_en, 'You can request services again once you renew.', 'You can use your discounts and coupons again once you renew.'),
  updated_at = now()
where kind = 'expired';
update public.email_templates set
  body_html = replace(body_html, 'لتبدأ بطلب الخدمات واستخدام بطاقتك الرقمية.', 'لتبدأ باستخدام بطاقتك الرقمية والاستفادة من الخصومات لدى شركائنا.'),
  body_html_en = replace(body_html_en, 'to start requesting services and use your digital card.', 'to start using your digital card and the discounts at our partners.'),
  updated_at = now()
where kind = 'unpaid_reminder';
