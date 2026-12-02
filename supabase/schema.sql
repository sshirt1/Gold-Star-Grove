-- =====================================================================
-- Gold Star Groove — database setup
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It is safe to run more than once.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------

create table if not exists public.parents (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.kids (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references auth.users on delete cascade,
  name text not null,
  auth_user_id uuid unique references auth.users on delete set null,
  login_username text unique,
  avatar jsonb not null default '{}'::jsonb,
  theme jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- PINs live in their own table that nobody can read directly (only via functions below).
create table if not exists public.kid_pins (
  kid_id uuid primary key references public.kids on delete cascade,
  pin_hash text not null
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.kids on delete cascade,
  name text not null,
  color text not null default '#6c5ce7',
  icon text not null default '📘',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.kids on delete cascade,
  subject_id uuid references public.subjects on delete cascade,
  title text not null,
  notes text not null default '',
  due_date date not null,
  size text not null default 'medium' check (size in ('small','medium','big')),
  done boolean not null default false,
  completed_at timestamptz,
  completed_on date,
  created_by text not null default 'kid',
  created_at timestamptz not null default now()
);

create table if not exists public.assignment_steps (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments on delete cascade,
  title text not null,
  done boolean not null default false,
  sort_order int not null default 0
);

create table if not exists public.time_sessions (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.kids on delete cascade,
  assignment_id uuid references public.assignments on delete set null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  manual boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.point_ledger (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.kids on delete cascade,
  amount int not null,
  reason text not null,
  kind text not null check (kind in ('earn','bonus','purchase','reward','refund','adjust')),
  assignment_id uuid references public.assignments on delete set null,
  bonus_date date,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create table if not exists public.rewards (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references auth.users on delete cascade,
  kid_id uuid references public.kids on delete cascade,
  title text not null,
  emoji text not null default '🎁',
  cost int not null check (cost >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.redemptions (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.kids on delete cascade,
  reward_id uuid references public.rewards on delete set null,
  title text not null,
  emoji text not null default '🎁',
  cost int not null,
  status text not null default 'requested' check (status in ('requested','approved','denied')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create table if not exists public.owned_items (
  kid_id uuid not null references public.kids on delete cascade,
  item_id text not null,
  source text not null default 'shop',
  acquired_at timestamptz not null default now(),
  primary key (kid_id, item_id)
);

create index if not exists assignments_kid_due on public.assignments (kid_id, due_date);
create index if not exists sessions_kid_started on public.time_sessions (kid_id, started_at);
create index if not exists ledger_kid on public.point_ledger (kid_id, status);

-- ---------------------------------------------------------------------
-- Access helpers
-- ---------------------------------------------------------------------

create or replace function public.can_access_kid(k uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from kids where id = k and (parent_id = auth.uid() or auth_user_id = auth.uid())
  );
$$;

create or replace function public.is_parent_of(k uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from kids where id = k and parent_id = auth.uid());
$$;

create or replace function public.kid_balance(k uuid)
returns int language sql stable security definer set search_path = public as $$
  select coalesce(sum(amount), 0)::int from point_ledger where kid_id = k and status = 'approved';
$$;

-- ---------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------

alter table public.parents enable row level security;
alter table public.kids enable row level security;
alter table public.kid_pins enable row level security;
alter table public.subjects enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_steps enable row level security;
alter table public.time_sessions enable row level security;
alter table public.point_ledger enable row level security;
alter table public.rewards enable row level security;
alter table public.redemptions enable row level security;
alter table public.owned_items enable row level security;

drop policy if exists parents_self on public.parents;
create policy parents_self on public.parents for all
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists kids_select on public.kids;
create policy kids_select on public.kids for select
  using (parent_id = auth.uid() or auth_user_id = auth.uid());
drop policy if exists kids_insert on public.kids;
create policy kids_insert on public.kids for insert with check (parent_id = auth.uid());
drop policy if exists kids_update on public.kids;
create policy kids_update on public.kids for update
  using (parent_id = auth.uid()) with check (parent_id = auth.uid());
drop policy if exists kids_delete on public.kids;
create policy kids_delete on public.kids for delete using (parent_id = auth.uid());

-- kid_pins: no policies → no direct access at all.

drop policy if exists subjects_all on public.subjects;
create policy subjects_all on public.subjects for all
  using (public.can_access_kid(kid_id)) with check (public.can_access_kid(kid_id));

drop policy if exists assignments_all on public.assignments;
create policy assignments_all on public.assignments for all
  using (public.can_access_kid(kid_id)) with check (public.can_access_kid(kid_id));

drop policy if exists steps_all on public.assignment_steps;
create policy steps_all on public.assignment_steps for all
  using (exists (select 1 from public.assignments a where a.id = assignment_id and public.can_access_kid(a.kid_id)))
  with check (exists (select 1 from public.assignments a where a.id = assignment_id and public.can_access_kid(a.kid_id)));

drop policy if exists sessions_all on public.time_sessions;
create policy sessions_all on public.time_sessions for all
  using (public.can_access_kid(kid_id)) with check (public.can_access_kid(kid_id));

-- Points, purchases and redemptions are read-only; changes go through the functions below.
drop policy if exists ledger_select on public.point_ledger;
create policy ledger_select on public.point_ledger for select using (public.can_access_kid(kid_id));

drop policy if exists redemptions_select on public.redemptions;
create policy redemptions_select on public.redemptions for select using (public.can_access_kid(kid_id));

drop policy if exists owned_select on public.owned_items;
create policy owned_select on public.owned_items for select using (public.can_access_kid(kid_id));

drop policy if exists rewards_parent on public.rewards;
create policy rewards_parent on public.rewards for all
  using (parent_id = auth.uid()) with check (parent_id = auth.uid());
drop policy if exists rewards_kid_select on public.rewards;
create policy rewards_kid_select on public.rewards for select using (
  exists (select 1 from public.kids k
          where k.auth_user_id = auth.uid() and k.parent_id = rewards.parent_id
            and (rewards.kid_id is null or rewards.kid_id = k.id))
);

-- ---------------------------------------------------------------------
-- Functions (RPC)
-- ---------------------------------------------------------------------

create or replace function public.set_kid_pin(p_kid uuid, p_pin text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not is_parent_of(p_kid) then raise exception 'Only a parent can set a PIN'; end if;
  if p_pin is null or p_pin = '' then
    delete from kid_pins where kid_id = p_kid;
  else
    if p_pin !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;
    insert into kid_pins (kid_id, pin_hash) values (p_kid, crypt(p_pin, gen_salt('bf')))
    on conflict (kid_id) do update set pin_hash = excluded.pin_hash;
  end if;
end $$;

create or replace function public.kid_has_pin(p_kid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select can_access_kid(p_kid) and exists (select 1 from kid_pins where kid_id = p_kid);
$$;

create or replace function public.verify_kid_pin(p_kid uuid, p_pin text)
returns boolean language plpgsql stable security definer set search_path = public, extensions as $$
declare h text;
begin
  if not can_access_kid(p_kid) then return false; end if;
  select pin_hash into h from kid_pins where kid_id = p_kid;
  if h is null then return true; end if;
  return h = crypt(coalesce(p_pin, ''), h);
end $$;

create or replace function public.save_kid_look(p_kid uuid, p_avatar jsonb, p_theme jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  update kids set avatar = coalesce(p_avatar, avatar), theme = coalesce(p_theme, theme) where id = p_kid;
end $$;

create or replace function public.link_kid_login(p_kid uuid, p_user uuid, p_username text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_parent_of(p_kid) then raise exception 'Only a parent can do this'; end if;
  update kids set auth_user_id = p_user, login_username = lower(p_username) where id = p_kid;
end $$;

create or replace function public.username_available(p_username text)
returns boolean language sql stable security definer set search_path = public as $$
  select not exists (select 1 from kids where login_username = lower(p_username));
$$;

-- Streak = consecutive days (ending today) with at least one finished assignment.
-- Saturdays and Sundays never break a streak.
create or replace function public.kid_streak(p_kid uuid, p_today date)
returns int language plpgsql stable security definer set search_path = public as $$
declare d date := p_today; n int := 0; has boolean;
begin
  if not exists (select 1 from assignments where kid_id = p_kid and done and completed_on = p_today) then
    d := p_today - 1; -- today isn't finished yet; count the streak up to yesterday
  end if;
  loop
    select exists (select 1 from assignments where kid_id = p_kid and done and completed_on = d) into has;
    if has then n := n + 1;
    elsif extract(isodow from d) in (6, 7) then null; -- weekend gap is fine
    else exit;
    end if;
    d := d - 1;
    exit when d < p_today - 400;
  end loop;
  return n;
end $$;

create or replace function public.complete_assignment(p_assignment uuid, p_today date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a assignments%rowtype;
  base int; early int; streak int; remaining int; due_today int;
  awards jsonb := '[]'::jsonb;
  all_done boolean := false;
begin
  select * into a from assignments where id = p_assignment;
  if not found or not can_access_kid(a.kid_id) then raise exception 'Not allowed'; end if;
  if a.done then raise exception 'Already done'; end if;

  update assignments set done = true, completed_at = now(), completed_on = p_today where id = a.id;

  base := case a.size when 'small' then 5 when 'big' then 25 else 10 end;
  insert into point_ledger (kid_id, amount, reason, kind, assignment_id)
    values (a.kid_id, base, 'Finished: ' || a.title, 'earn', a.id);
  awards := awards || jsonb_build_object('reason', 'Finished!', 'amount', base);

  early := a.due_date - p_today;
  if early >= 2 then
    insert into point_ledger (kid_id, amount, reason, kind, assignment_id)
      values (a.kid_id, 5, 'Early Bird bonus', 'bonus', a.id);
    awards := awards || jsonb_build_object('reason', 'Early Bird bonus', 'amount', 5);
  elsif early = 1 then
    insert into point_ledger (kid_id, amount, reason, kind, assignment_id)
      values (a.kid_id, 2, 'Ahead of schedule', 'bonus', a.id);
    awards := awards || jsonb_build_object('reason', 'Ahead of schedule', 'amount', 2);
  end if;

  select count(*) into remaining from assignments
    where kid_id = a.kid_id and not done and due_date <= p_today;
  select count(*) into due_today from assignments
    where kid_id = a.kid_id and due_date = p_today;
  if remaining = 0 and due_today > 0 and not exists (
      select 1 from point_ledger where kid_id = a.kid_id and bonus_date = p_today
        and reason = 'All done for today!' and status <> 'rejected') then
    insert into point_ledger (kid_id, amount, reason, kind, assignment_id, bonus_date)
      values (a.kid_id, 5, 'All done for today!', 'bonus', a.id, p_today);
    awards := awards || jsonb_build_object('reason', 'All done for today!', 'amount', 5);
    all_done := true;
  end if;

  streak := kid_streak(a.kid_id, p_today);
  if streak >= 3 and (streak = 3 or streak % 5 = 0) and not exists (
      select 1 from point_ledger where kid_id = a.kid_id and bonus_date = p_today
        and reason like 'Streak%' and status <> 'rejected') then
    insert into point_ledger (kid_id, amount, reason, kind, assignment_id, bonus_date)
      values (a.kid_id, case when streak = 3 then 5 when streak = 5 then 10 else 15 end,
              'Streak bonus: ' || streak || ' days', 'bonus', a.id, p_today);
    awards := awards || jsonb_build_object('reason', streak || '-day streak!',
              'amount', case when streak = 3 then 5 when streak = 5 then 10 else 15 end);
  end if;

  -- finishing the assignment also finishes any running timer for it
  update time_sessions set ended_at = now() where assignment_id = a.id and ended_at is null;

  return jsonb_build_object('awards', awards, 'allDone', all_done, 'streak', streak);
end $$;

create or replace function public.uncomplete_assignment(p_assignment uuid)
returns void language plpgsql security definer set search_path = public as $$
declare a assignments%rowtype;
begin
  select * into a from assignments where id = p_assignment;
  if not found or not can_access_kid(a.kid_id) then raise exception 'Not allowed'; end if;
  if exists (select 1 from point_ledger where assignment_id = a.id and status = 'approved') then
    raise exception 'A grown-up already approved the points for this one';
  end if;
  delete from point_ledger where assignment_id = a.id and status = 'pending';
  update assignments set done = false, completed_at = null, completed_on = null where id = a.id;
end $$;

create or replace function public.decide_points(p_ids uuid[], p_approve boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  update point_ledger set status = case when p_approve then 'approved' else 'rejected' end,
         decided_at = now()
   where id = any(p_ids) and status = 'pending' and is_parent_of(kid_id);
end $$;

create or replace function public.adjust_points(p_kid uuid, p_amount int, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_parent_of(p_kid) then raise exception 'Only a parent can do this'; end if;
  insert into point_ledger (kid_id, amount, reason, kind, status, decided_at)
    values (p_kid, p_amount, coalesce(nullif(p_reason, ''), 'Bonus from a grown-up'), 'adjust', 'approved', now());
end $$;

create or replace function public.buy_item(p_kid uuid, p_item text, p_cost int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_cost < 0 then raise exception 'Bad price'; end if;
  if exists (select 1 from owned_items where kid_id = p_kid and item_id = p_item) then
    raise exception 'You already own this';
  end if;
  if kid_balance(p_kid) < p_cost then raise exception 'Not enough stars yet'; end if;
  insert into point_ledger (kid_id, amount, reason, kind, status, decided_at)
    values (p_kid, -p_cost, 'Bought ' || p_item, 'purchase', 'approved', now());
  insert into owned_items (kid_id, item_id, source) values (p_kid, p_item, 'shop');
end $$;

create or replace function public.grant_items(p_kid uuid, p_items text[])
returns void language plpgsql security definer set search_path = public as $$
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  insert into owned_items (kid_id, item_id, source)
    select p_kid, unnest(p_items), 'milestone'
  on conflict do nothing;
end $$;

create or replace function public.request_reward(p_kid uuid, p_reward uuid)
returns void language plpgsql security definer set search_path = public as $$
declare r rewards%rowtype;
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  select * into r from rewards where id = p_reward and active
     and parent_id = (select parent_id from kids where id = p_kid)
     and (kid_id is null or kid_id = p_kid);
  if not found then raise exception 'Prize not found'; end if;
  if kid_balance(p_kid) < r.cost then raise exception 'Not enough stars yet'; end if;
  insert into point_ledger (kid_id, amount, reason, kind, status, decided_at)
    values (p_kid, -r.cost, 'Prize: ' || r.title, 'reward', 'approved', now());
  insert into redemptions (kid_id, reward_id, title, emoji, cost)
    values (p_kid, r.id, r.title, r.emoji, r.cost);
end $$;

create or replace function public.decide_reward(p_redemption uuid, p_approve boolean)
returns void language plpgsql security definer set search_path = public as $$
declare d redemptions%rowtype;
begin
  select * into d from redemptions where id = p_redemption;
  if not found or not is_parent_of(d.kid_id) then raise exception 'Not allowed'; end if;
  if d.status <> 'requested' then return; end if;
  update redemptions set status = case when p_approve then 'approved' else 'denied' end,
         decided_at = now() where id = d.id;
  if not p_approve then
    insert into point_ledger (kid_id, amount, reason, kind, status, decided_at)
      values (d.kid_id, d.cost, 'Refund: ' || d.title, 'refund', 'approved', now());
  end if;
end $$;

-- ---------------------------------------------------------------------
-- Storage for background photos (private, one folder per kid)
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('backgrounds', 'backgrounds', false)
on conflict (id) do nothing;

drop policy if exists "bg read" on storage.objects;
create policy "bg read" on storage.objects for select to authenticated
  using (bucket_id = 'backgrounds' and public.can_access_kid(((storage.foldername(name))[1])::uuid));
drop policy if exists "bg write" on storage.objects;
create policy "bg write" on storage.objects for insert to authenticated
  with check (bucket_id = 'backgrounds' and public.can_access_kid(((storage.foldername(name))[1])::uuid));
drop policy if exists "bg update" on storage.objects;
create policy "bg update" on storage.objects for update to authenticated
  using (bucket_id = 'backgrounds' and public.can_access_kid(((storage.foldername(name))[1])::uuid));
drop policy if exists "bg delete" on storage.objects;
create policy "bg delete" on storage.objects for delete to authenticated
  using (bucket_id = 'backgrounds' and public.can_access_kid(((storage.foldername(name))[1])::uuid));

-- ---------------------------------------------------------------------
-- API access
-- ---------------------------------------------------------------------

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on public.kid_pins from anon, authenticated;
revoke insert, update, delete on public.point_ledger, public.redemptions, public.owned_items from authenticated;
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
