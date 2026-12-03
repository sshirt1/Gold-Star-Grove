-- =====================================================================
-- Gold Star Groove — Version 2 database update
-- Run AFTER schema.sql. Only ADDS things (tables, columns, functions,
-- rules) so existing families keep all their data and V1 keeps working.
-- Safe to run more than once.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Families with more than one parent
-- The family is identified by the original parent's user id (kids.parent_id).
-- ---------------------------------------------------------------------

create table if not exists public.parent_links (
  member_id uuid primary key references auth.users on delete cascade,
  owner_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.family_invites (
  code text primary key,
  owner_id uuid not null references auth.users on delete cascade,
  email text,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  used_by uuid references auth.users on delete set null,
  used_at timestamptz
);

create or replace function public.family_of(u uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select coalesce((select owner_id from parent_links where member_id = u), u);
$$;

-- The family the signed-in person belongs to (works for parents and kid logins).
create or replace function public.my_family()
returns uuid language sql stable security definer set search_path = public as $$
  select coalesce((select parent_id from kids where auth_user_id = auth.uid() limit 1), family_of(auth.uid()));
$$;

create or replace function public.is_kid_login()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from kids where auth_user_id = auth.uid());
$$;

-- Same names as V1, now family-aware.
create or replace function public.can_access_kid(k uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from kids where id = k and (parent_id = family_of(auth.uid()) or auth_user_id = auth.uid())
  );
$$;

create or replace function public.is_parent_of(k uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from kids where id = k and parent_id = family_of(auth.uid()))
     and not exists (select 1 from kids where auth_user_id = auth.uid());
$$;

alter table public.parent_links enable row level security;
alter table public.family_invites enable row level security;

drop policy if exists links_select on public.parent_links;
create policy links_select on public.parent_links for select
  using (member_id = auth.uid() or owner_id = public.family_of(auth.uid()));

drop policy if exists invites_select on public.family_invites;
create policy invites_select on public.family_invites for select
  using (owner_id = public.family_of(auth.uid()));

-- Parents can see the other parents in their family.
drop policy if exists parents_self on public.parents;
drop policy if exists parents_select on public.parents;
create policy parents_select on public.parents for select
  using (public.family_of(id) = public.family_of(auth.uid()));
drop policy if exists parents_insert on public.parents;
create policy parents_insert on public.parents for insert with check (id = auth.uid());
drop policy if exists parents_update on public.parents;
create policy parents_update on public.parents for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists kids_select on public.kids;
create policy kids_select on public.kids for select
  using (parent_id = public.family_of(auth.uid()) or auth_user_id = auth.uid());
drop policy if exists kids_insert on public.kids;
create policy kids_insert on public.kids for insert with check (parent_id = public.family_of(auth.uid()));
drop policy if exists kids_update on public.kids;
create policy kids_update on public.kids for update
  using (parent_id = public.family_of(auth.uid())) with check (parent_id = public.family_of(auth.uid()));
drop policy if exists kids_delete on public.kids;
create policy kids_delete on public.kids for delete using (parent_id = public.family_of(auth.uid()));

drop policy if exists rewards_parent on public.rewards;
create policy rewards_parent on public.rewards for all
  using (parent_id = public.family_of(auth.uid())) with check (parent_id = public.family_of(auth.uid()));

create or replace function public.create_invite(p_email text)
returns text language plpgsql security definer set search_path = public as $$
declare c text; alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  if auth.uid() is null or is_kid_login() then raise exception 'Only a parent can invite'; end if;
  loop
    c := '';
    for i in 1..6 loop c := c || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1); end loop;
    exit when not exists (select 1 from family_invites where code = c);
  end loop;
  insert into family_invites (code, owner_id, email, created_by)
    values (c, family_of(auth.uid()), nullif(lower(trim(p_email)), ''), auth.uid());
  return c;
end $$;

create or replace function public.join_family(p_code text)
returns void language plpgsql security definer set search_path = public as $$
declare inv family_invites%rowtype;
begin
  if auth.uid() is null or is_kid_login() then raise exception 'Only a grown-up account can join a family'; end if;
  select * into inv from family_invites where code = upper(trim(p_code));
  if not found then raise exception 'That invite code doesn''t exist'; end if;
  if inv.used_by is not null then raise exception 'That invite code was already used'; end if;
  if inv.created_at < now() - interval '14 days' then raise exception 'That invite code has expired. Ask for a new one.'; end if;
  if inv.owner_id = auth.uid() or family_of(auth.uid()) = inv.owner_id then raise exception 'You''re already in this family'; end if;
  if exists (select 1 from parent_links where member_id = auth.uid()) then raise exception 'You''re already part of another family'; end if;
  if exists (select 1 from kids where parent_id = auth.uid()) then
    raise exception 'Your account already has its own kids, so it can''t join another family';
  end if;
  if exists (select 1 from parent_links where owner_id = auth.uid()) then
    raise exception 'Another parent already joined your account, so it can''t join a different family';
  end if;
  insert into parent_links (member_id, owner_id) values (auth.uid(), inv.owner_id);
  update family_invites set used_by = auth.uid(), used_at = now() where code = inv.code;
  -- Move any prizes this account made on its own into the family.
  update rewards set parent_id = inv.owner_id where parent_id = auth.uid();
end $$;

-- Joins automatically when another parent invited this email address.
create or replace function public.claim_email_invite()
returns boolean language plpgsql security definer set search_path = public as $$
declare c text; e text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if e = '' or exists (select 1 from parent_links where member_id = auth.uid()) then return false; end if;
  select code into c from family_invites
   where email = e and used_by is null and created_at > now() - interval '14 days'
   order by created_at desc limit 1;
  if c is null then return false; end if;
  perform join_family(c);
  return true;
exception when others then
  return false;
end $$;

create or replace function public.family_parents()
returns table (id uuid, display_name text, is_owner boolean, is_me boolean)
language sql stable security definer set search_path = public as $$
  select p.id, p.display_name, p.id = family_of(auth.uid()), p.id = auth.uid()
    from parents p
   where family_of(p.id) = family_of(auth.uid()) and not is_kid_login()
   order by p.id = family_of(auth.uid()) desc, p.created_at;
$$;

-- Display names of the family's grown-ups (kids can see these too, e.g. "Approved by Mom").
create or replace function public.family_names()
returns table (id uuid, display_name text)
language sql stable security definer set search_path = public as $$
  select p.id, p.display_name from parents p where family_of(p.id) = my_family();
$$;

create or replace function public.remove_parent(p_member uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_member = auth.uid() or family_of(auth.uid()) = auth.uid() then
    delete from parent_links where member_id = p_member and owner_id = family_of(auth.uid());
  else
    raise exception 'Only the main account can remove another parent';
  end if;
end $$;

create or replace function public.set_display_name(p_name text)
returns void language sql security definer set search_path = public as $$
  update parents set display_name = left(trim(p_name), 40) where id = auth.uid();
$$;

-- ---------------------------------------------------------------------
-- Chores
-- ---------------------------------------------------------------------

create table if not exists public.chores (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.kids on delete cascade,
  title text not null,
  icon text not null default '🧹',
  stars int not null default 5 check (stars between 0 and 500),
  repeat text not null default 'daily' check (repeat in ('once','daily','weekdays','weekly')),
  weekdays int[] not null default '{}', -- 0 = Sunday … 6 = Saturday
  due_date date,
  photo_required boolean not null default false,
  active boolean not null default true,
  created_by text not null default 'parent',
  created_by_user uuid default auth.uid(),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.chore_completions (
  id uuid primary key default gen_random_uuid(),
  chore_id uuid not null references public.chores on delete cascade,
  kid_id uuid not null references public.kids on delete cascade,
  period_key date not null,   -- the day (daily/weekdays), Monday of the week (weekly), or 1970-01-01 (one-time)
  completed_on date not null,
  completed_at timestamptz not null default now(),
  photo_path text,
  unique (chore_id, period_key)
);

create index if not exists chore_completions_kid on public.chore_completions (kid_id, completed_on);

alter table public.chores enable row level security;
alter table public.chore_completions enable row level security;

drop policy if exists chores_all on public.chores;
create policy chores_all on public.chores for all
  using (public.can_access_kid(kid_id)) with check (public.can_access_kid(kid_id));
drop policy if exists completions_select on public.chore_completions;
create policy completions_select on public.chore_completions for select using (public.can_access_kid(kid_id));

-- ---------------------------------------------------------------------
-- New columns on existing tables (all optional, so V1 is unaffected)
-- ---------------------------------------------------------------------

alter table public.point_ledger add column if not exists decided_by uuid references auth.users on delete set null;
alter table public.point_ledger add column if not exists note text;
alter table public.point_ledger add column if not exists chore_id uuid references public.chores on delete set null;
alter table public.point_ledger add column if not exists completion_id uuid references public.chore_completions on delete set null;
alter table public.redemptions add column if not exists decided_by uuid references auth.users on delete set null;
alter table public.assignments add column if not exists photo_path text;
alter table public.rewards add column if not exists photo_path text;

create table if not exists public.prize_requests (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.kids on delete cascade,
  title text not null,
  note text not null default '',
  suggested_cost int not null default 0 check (suggested_cost >= 0),
  photo_path text,
  status text not null default 'pending' check (status in ('pending','approved','declined')),
  final_cost int,
  reward_id uuid references public.rewards on delete set null,
  decided_by uuid references auth.users on delete set null,
  parent_note text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
alter table public.prize_requests enable row level security;
drop policy if exists prize_requests_select on public.prize_requests;
create policy prize_requests_select on public.prize_requests for select using (public.can_access_kid(kid_id));
drop policy if exists prize_requests_insert on public.prize_requests;
create policy prize_requests_insert on public.prize_requests for insert
  with check (public.can_access_kid(kid_id) and status = 'pending' and reward_id is null and decided_by is null);

-- ---------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------

create or replace function public.complete_chore(p_chore uuid, p_today date, p_photo text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c chores%rowtype; dow int := extract(dow from p_today)::int; k date; comp uuid;
  remaining int; scheduled int; awards jsonb := '[]'::jsonb; all_done boolean := false;
begin
  select * into c from chores where id = p_chore;
  if not found or not can_access_kid(c.kid_id) then raise exception 'Not allowed'; end if;
  if not c.active then raise exception 'This chore is turned off'; end if;
  if c.repeat = 'weekdays' and not (dow = any(c.weekdays)) then raise exception 'This chore isn''t on today'; end if;
  k := case c.repeat
         when 'once' then date '1970-01-01'
         when 'weekly' then p_today - (extract(isodow from p_today)::int - 1)
         else p_today end;
  if exists (select 1 from chore_completions where chore_id = c.id and period_key = k) then
    raise exception 'Already done';
  end if;
  if c.photo_required and coalesce(p_photo, '') = '' then raise exception 'This chore needs a photo first 📸'; end if;

  insert into chore_completions (chore_id, kid_id, period_key, completed_on, photo_path)
    values (c.id, c.kid_id, k, p_today, nullif(p_photo, '')) returning id into comp;
  insert into point_ledger (kid_id, amount, reason, kind, chore_id, completion_id)
    values (c.kid_id, c.stars, 'Chore: ' || c.title, 'earn', c.id, comp);
  awards := awards || jsonb_build_object('reason', 'Chore done!', 'amount', c.stars);

  if c.repeat in ('daily', 'weekdays') then
    select count(*) into scheduled from chores ch
     where ch.kid_id = c.kid_id and ch.active
       and (ch.repeat = 'daily' or (ch.repeat = 'weekdays' and dow = any(ch.weekdays)));
    select count(*) into remaining from chores ch
     where ch.kid_id = c.kid_id and ch.active
       and (ch.repeat = 'daily' or (ch.repeat = 'weekdays' and dow = any(ch.weekdays)))
       and not exists (select 1 from chore_completions cc where cc.chore_id = ch.id and cc.period_key = p_today);
    if scheduled >= 2 and remaining = 0 and not exists (
        select 1 from point_ledger where kid_id = c.kid_id and bonus_date = p_today
          and reason = 'All chores done today!' and status <> 'rejected') then
      insert into point_ledger (kid_id, amount, reason, kind, chore_id, completion_id, bonus_date)
        values (c.kid_id, 3, 'All chores done today!', 'bonus', c.id, comp, p_today);
      awards := awards || jsonb_build_object('reason', 'All chores done today!', 'amount', 3);
      all_done := true;
    end if;
  end if;

  return jsonb_build_object('awards', awards, 'allDone', all_done, 'streak', 0, 'completionId', comp);
end $$;

create or replace function public.uncomplete_chore(p_completion uuid)
returns void language plpgsql security definer set search_path = public as $$
declare cc chore_completions%rowtype;
begin
  select * into cc from chore_completions where id = p_completion;
  if not found or not can_access_kid(cc.kid_id) then raise exception 'Not allowed'; end if;
  if exists (select 1 from point_ledger where completion_id = cc.id and status = 'approved') then
    raise exception 'A grown-up already approved the stars for this one';
  end if;
  delete from point_ledger where completion_id = cc.id and status = 'pending';
  delete from chore_completions where id = cc.id;
end $$;

-- Approve / reject with an optional note; records which parent did it.
create or replace function public.review_points(p_ids uuid[], p_approve boolean, p_note text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update point_ledger set status = case when p_approve then 'approved' else 'rejected' end,
         decided_at = now(), decided_by = auth.uid(), note = nullif(trim(coalesce(p_note, '')), '')
   where id = any(p_ids) and status = 'pending' and is_parent_of(kid_id);
end $$;

-- V1 name kept for older app versions; now also records who approved.
create or replace function public.decide_points(p_ids uuid[], p_approve boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform review_points(p_ids, p_approve, null);
end $$;

-- Change the stars on a finished task that hasn't been approved yet.
create or replace function public.set_pending_amount(p_id uuid, p_amount int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_amount < 0 or p_amount > 1000 then raise exception 'Stars must be between 0 and 1000'; end if;
  update point_ledger set amount = p_amount
   where id = p_id and status = 'pending' and is_parent_of(kid_id);
  if not found then raise exception 'That entry can''t be changed'; end if;
end $$;

-- Add or remove stars on a task after it was approved (shown as its own line).
create or replace function public.adjust_task_points(p_kid uuid, p_amount int, p_reason text, p_assignment uuid, p_chore uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_parent_of(p_kid) then raise exception 'Only a parent can do this'; end if;
  if p_amount = 0 then return; end if;
  insert into point_ledger (kid_id, amount, reason, kind, status, decided_at, decided_by, assignment_id, chore_id)
    values (p_kid, p_amount, coalesce(nullif(trim(p_reason), ''), 'Adjusted by a grown-up'), 'adjust',
            'approved', now(), auth.uid(), p_assignment, p_chore);
end $$;

create or replace function public.adjust_points(p_kid uuid, p_amount int, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform adjust_task_points(p_kid, p_amount, coalesce(nullif(p_reason, ''), 'Bonus from a grown-up'), null, null);
end $$;

create or replace function public.decide_reward(p_redemption uuid, p_approve boolean)
returns void language plpgsql security definer set search_path = public as $$
declare d redemptions%rowtype;
begin
  select * into d from redemptions where id = p_redemption;
  if not found or not is_parent_of(d.kid_id) then raise exception 'Not allowed'; end if;
  if d.status <> 'requested' then return; end if;
  update redemptions set status = case when p_approve then 'approved' else 'denied' end,
         decided_at = now(), decided_by = auth.uid() where id = d.id;
  if not p_approve then
    insert into point_ledger (kid_id, amount, reason, kind, status, decided_at, decided_by)
      values (d.kid_id, d.cost, 'Refund: ' || d.title, 'refund', 'approved', now(), auth.uid());
  end if;
end $$;

create or replace function public.decide_prize_request(p_id uuid, p_approve boolean, p_cost int, p_note text)
returns void language plpgsql security definer set search_path = public as $$
declare r prize_requests%rowtype; new_reward uuid;
begin
  select * into r from prize_requests where id = p_id;
  if not found or not is_parent_of(r.kid_id) then raise exception 'Not allowed'; end if;
  if r.status <> 'pending' then return; end if;
  if p_approve then
    if p_cost is null or p_cost < 0 then raise exception 'Set a star price'; end if;
    insert into rewards (parent_id, kid_id, title, emoji, cost, photo_path)
      values ((select parent_id from kids where id = r.kid_id), r.kid_id, r.title, '🎁', p_cost, r.photo_path)
      returning id into new_reward;
  end if;
  update prize_requests set status = case when p_approve then 'approved' else 'declined' end,
         final_cost = case when p_approve then p_cost end, reward_id = new_reward,
         decided_by = auth.uid(), parent_note = nullif(trim(coalesce(p_note, '')), ''), decided_at = now()
   where id = r.id;
end $$;

-- ---------------------------------------------------------------------
-- Photos (proof photos, prize photos, prize request photos)
-- Paths: <kid id>/...  or  family/<family id>/...
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

create or replace function public.photo_allowed(p_name text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare f text[] := storage.foldername(p_name);
begin
  if f[1] = 'family' then return f[2] = my_family()::text; end if;
  return can_access_kid(f[1]::uuid);
exception when others then
  return false;
end $$;

drop policy if exists "photos read" on storage.objects;
create policy "photos read" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and public.photo_allowed(name));
drop policy if exists "photos write" on storage.objects;
create policy "photos write" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and public.photo_allowed(name));
drop policy if exists "photos update" on storage.objects;
create policy "photos update" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and public.photo_allowed(name));
drop policy if exists "photos delete" on storage.objects;
create policy "photos delete" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and public.photo_allowed(name));

-- ---------------------------------------------------------------------
-- API access
-- ---------------------------------------------------------------------

grant select, insert, update, delete on public.parent_links, public.family_invites, public.chores,
  public.chore_completions, public.prize_requests to authenticated;
revoke insert, update, delete on public.parent_links, public.family_invites, public.chore_completions from authenticated;
revoke update, delete on public.prize_requests from authenticated;
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
