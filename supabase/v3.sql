-- =====================================================================
-- Gold Star Groove — Version 3 (run after schema.sql and v2.sql)
--   * Two wallets: ⭐ Stars (avatar shop) and 💵 Prize Bucks (real prizes)
--   * Several photos per prize
--   * Math practice: grade level per kid, quiz attempts, stars & medals
-- Only adds things, so it's safe on a live database and safe to re-run.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Wallets
-- Every star entry says which wallet it counts toward:
--   'both'  = earned (homework, chores, practice, bonuses, adjustments)
--   'stars' = avatar shop purchases
--   'bucks' = real prizes and their refunds
-- With two wallets on:  Stars = both + stars,  Prize Bucks = both + bucks.
-- With two wallets off: one balance = the sum of everything (same as V2).
-- ---------------------------------------------------------------------

alter table public.point_ledger add column if not exists wallet text not null default 'both';
do $$ begin
  alter table public.point_ledger add constraint point_ledger_wallet_check check (wallet in ('both', 'stars', 'bucks'));
exception when duplicate_object then null; end $$;

-- Rebuild history: past avatar purchases came out of Stars, past prizes/refunds out of Prize Bucks.
update public.point_ledger set wallet = 'stars' where kind = 'purchase' and wallet = 'both';
update public.point_ledger set wallet = 'bucks' where kind in ('reward', 'refund') and wallet = 'both';

-- Older app versions don't send a wallet, so pick it from the kind.
create or replace function public.ledger_default_wallet()
returns trigger language plpgsql as $$
begin
  if new.wallet = 'both' then
    if new.kind = 'purchase' then new.wallet := 'stars';
    elsif new.kind in ('reward', 'refund') then new.wallet := 'bucks';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists ledger_default_wallet on public.point_ledger;
create trigger ledger_default_wallet before insert on public.point_ledger
  for each row execute function public.ledger_default_wallet();

-- Family setting (stored on the family owner's row): two wallets on/off.
alter table public.parents add column if not exists two_wallets boolean not null default true;

create or replace function public.family_two_wallets(k uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select p.two_wallets from kids kk join parents p on p.id = kk.parent_id where kk.id = k), true);
$$;

create or replace function public.family_settings()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('two_wallets', coalesce((select two_wallets from parents where id = my_family()), true));
$$;

create or replace function public.set_two_wallets(p_on boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or is_kid_login() then raise exception 'Only a parent can change this'; end if;
  update parents set two_wallets = p_on where id = family_of(auth.uid());
end $$;

-- p_wallet: 'stars' or 'bucks'. With one wallet, both return the single balance.
create or replace function public.wallet_balance(k uuid, p_wallet text)
returns int language sql stable security definer set search_path = public as $$
  select coalesce(sum(amount), 0)::int from point_ledger
   where kid_id = k and status = 'approved'
     and (not family_two_wallets(k) or wallet in ('both', p_wallet));
$$;

create or replace function public.buy_item(p_kid uuid, p_item text, p_cost int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_cost < 0 then raise exception 'Bad price'; end if;
  if exists (select 1 from owned_items where kid_id = p_kid and item_id = p_item) then
    raise exception 'You already own this';
  end if;
  if wallet_balance(p_kid, 'stars') < p_cost then raise exception 'Not enough stars yet'; end if;
  insert into point_ledger (kid_id, amount, reason, kind, status, decided_at, wallet)
    values (p_kid, -p_cost, 'Bought ' || p_item, 'purchase', 'approved', now(), 'stars');
  insert into owned_items (kid_id, item_id, source) values (p_kid, p_item, 'shop');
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
  if wallet_balance(p_kid, 'bucks') < r.cost then
    raise exception '%', case when family_two_wallets(p_kid) then 'Not enough Prize Bucks yet' else 'Not enough stars yet' end;
  end if;
  insert into point_ledger (kid_id, amount, reason, kind, status, decided_at, wallet)
    values (p_kid, -r.cost, 'Prize: ' || r.title, 'reward', 'approved', now(), 'bucks');
  insert into redemptions (kid_id, reward_id, title, emoji, cost)
    values (p_kid, r.id, r.title, r.emoji, r.cost);
end $$;

-- ---------------------------------------------------------------------
-- Several photos per prize (photo_path stays as the first one for older app versions)
-- ---------------------------------------------------------------------

alter table public.rewards add column if not exists photo_paths text[] not null default '{}';
update public.rewards set photo_paths = array[photo_path]
 where photo_path is not null and cardinality(photo_paths) = 0;

-- ---------------------------------------------------------------------
-- Math practice
-- ---------------------------------------------------------------------

alter table public.kids add column if not exists math_level text;

create table if not exists public.practice_attempts (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid not null references public.kids on delete cascade,
  level text not null,                -- e.g. 'k', 'g5h'
  topic text not null,                -- e.g. 'dec-multiply'
  mode text not null default 'quiz' check (mode in ('quiz', 'challenge')),
  score int not null check (score >= 0),
  total int not null check (total between 1 and 30),
  passed boolean not null,
  seconds int not null default 0,
  details jsonb not null default '{}'::jsonb,  -- questions, answers, hints used, scratch pad strokes
  done_on date not null,
  created_at timestamptz not null default now(),
  check (score <= total)
);
create index if not exists practice_attempts_kid on public.practice_attempts (kid_id, topic, created_at);
alter table public.practice_attempts enable row level security;
drop policy if exists practice_select on public.practice_attempts;
create policy practice_select on public.practice_attempts for select using (public.can_access_kid(kid_id));

alter table public.point_ledger add column if not exists practice_id uuid references public.practice_attempts on delete set null;

-- One row per medal earned, so a medal is never given twice or skipped.
create table if not exists public.practice_medals (
  kid_id uuid not null references public.kids on delete cascade,
  topic text not null,
  medal text not null check (medal in ('bronze', 'silver', 'gold')),
  attempt_id uuid references public.practice_attempts on delete set null,
  earned_at timestamptz not null default now(),
  primary key (kid_id, topic, medal)
);
alter table public.practice_medals enable row level security;
drop policy if exists medals_select on public.practice_medals;
create policy medals_select on public.practice_medals for select using (public.can_access_kid(kid_id));

-- Saves a finished quiz and hands out stars (pending until a parent approves):
--   1 per correct answer and +5 for 80%+ (only the first 3 quizzes per topic per day),
--   medals (always): bronze = first pass +10, silver = third pass +15,
--   gold = 100% on a challenge quiz +25.
create or replace function public.finish_practice(
  p_kid uuid, p_level text, p_topic text, p_mode text, p_score int, p_total int,
  p_seconds int, p_details jsonb, p_today date, p_topic_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a uuid; v_passed boolean; earning int; passes int; awards jsonb := '[]'::jsonb;
  medals text[] := '{}'; m text; bonus int; capped boolean;
  label text := coalesce(nullif(trim(p_topic_name), ''), p_topic);
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_total < 1 or p_total > 30 or p_score < 0 or p_score > p_total then raise exception 'Bad score'; end if;
  if p_mode not in ('quiz', 'challenge') then raise exception 'Bad mode'; end if;
  v_passed := p_score * 10 >= p_total * 8;

  select count(*) into earning from practice_attempts pa
   where pa.kid_id = p_kid and pa.topic = p_topic and pa.done_on = p_today
     and exists (select 1 from point_ledger l where l.practice_id = pa.id and l.kind = 'earn');
  capped := earning >= 3;

  insert into practice_attempts (kid_id, level, topic, mode, score, total, passed, seconds, details, done_on)
    values (p_kid, p_level, p_topic, p_mode, p_score, p_total, v_passed, greatest(0, p_seconds), coalesce(p_details, '{}'::jsonb), p_today)
    returning id into a;

  if not capped and p_score > 0 then
    insert into point_ledger (kid_id, amount, reason, kind, practice_id)
      values (p_kid, p_score, 'Practice: ' || label || ' (' || p_score || '/' || p_total || ')', 'earn', a);
    awards := awards || jsonb_build_object('reason', p_score || ' right answers', 'amount', p_score);
  end if;
  if not capped and v_passed then
    insert into point_ledger (kid_id, amount, reason, kind, practice_id)
      values (p_kid, 5, 'Quiz passed: ' || label, 'bonus', a);
    awards := awards || jsonb_build_object('reason', 'Passed the quiz!', 'amount', 5);
  end if;

  if v_passed then
    select count(*) into passes from practice_attempts pa where pa.kid_id = p_kid and pa.topic = p_topic and pa.passed;
    if passes >= 1 then medals := medals || 'bronze'::text; end if;
    if passes >= 3 then medals := medals || 'silver'::text; end if;
    if p_mode = 'challenge' and p_score = p_total then medals := medals || 'gold'::text; end if;
    foreach m in array medals loop
      insert into practice_medals (kid_id, topic, medal, attempt_id) values (p_kid, p_topic, m, a)
        on conflict do nothing;
      if found then
        bonus := case m when 'bronze' then 10 when 'silver' then 15 else 25 end;
        insert into point_ledger (kid_id, amount, reason, kind, practice_id)
          values (p_kid, bonus, initcap(m) || ' medal: ' || label, 'bonus', a);
        awards := awards || jsonb_build_object('reason', initcap(m) || ' medal!', 'amount', bonus, 'medal', m);
      end if;
    end loop;
  end if;
  return jsonb_build_object('id', a, 'awards', awards, 'passed', v_passed, 'capped', capped);
end $$;

-- ---------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------
grant select on public.practice_attempts to authenticated;
grant select on public.practice_medals to authenticated;
revoke execute on function public.ledger_default_wallet() from public, anon;
grant execute on function public.family_two_wallets(uuid) to authenticated;
grant execute on function public.family_settings() to authenticated;
grant execute on function public.set_two_wallets(boolean) to authenticated;
grant execute on function public.wallet_balance(uuid, text) to authenticated;
grant execute on function public.finish_practice(uuid, text, text, text, int, int, int, jsonb, date, text) to authenticated;
revoke execute on function public.family_two_wallets(uuid) from anon;
revoke execute on function public.family_settings() from anon;
revoke execute on function public.set_two_wallets(boolean) from anon;
revoke execute on function public.wallet_balance(uuid, text) from anon;
revoke execute on function public.finish_practice(uuid, text, text, text, int, int, int, jsonb, date, text) from anon;
