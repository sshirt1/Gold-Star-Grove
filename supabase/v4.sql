-- =====================================================================
-- Gold Star Groove — Version 4 (run after schema.sql, v2.sql and v3.sql)
--   * Hebrew: on/off per kid, Hear & Learn rewards, Easy/Medium/Hard quizzes
--   * Parents can record their own voice for Hebrew words
-- Only adds things, so it's safe on a live database and safe to re-run.
-- =====================================================================

alter table public.kids add column if not exists hebrew boolean not null default false;
alter table public.kids add column if not exists hebrew_translit boolean not null default true;
alter table public.practice_attempts add column if not exists difficulty text;

-- Hear & Learn finished (2 stars the first time per category and level)
create table if not exists public.practice_learned (
  kid_id uuid not null references public.kids on delete cascade,
  topic text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  done_at timestamptz not null default now(),
  primary key (kid_id, topic, difficulty)
);
alter table public.practice_learned enable row level security;
drop policy if exists learned_select on public.practice_learned;
create policy learned_select on public.practice_learned for select using (public.can_access_kid(kid_id));

create or replace function public.finish_learn(p_kid uuid, p_topic text, p_difficulty text, p_topic_name text)
returns int language plpgsql security definer set search_path = public as $$
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_difficulty not in ('easy', 'medium', 'hard') then raise exception 'Bad level'; end if;
  insert into practice_learned (kid_id, topic, difficulty) values (p_kid, p_topic, p_difficulty) on conflict do nothing;
  if not found then return 0; end if;
  insert into point_ledger (kid_id, amount, reason, kind)
    values (p_kid, 2, 'Hebrew: heard all the words — ' || coalesce(nullif(trim(p_topic_name), ''), p_topic) || ' (' || initcap(p_difficulty) || ')', 'earn');
  return 2;
end $$;

-- A finished language quiz (stars pending until a parent approves):
--   first pass of a level = its medal only (Easy 🥉 +10, Medium 🥈 +15, Hard 🥇 +25);
--   later passes = 10 stars, only the first 3 star quizzes per category per day.
create or replace function public.finish_lang(
  p_kid uuid, p_lang text, p_topic text, p_difficulty text, p_score int, p_total int,
  p_seconds int, p_details jsonb, p_today date, p_topic_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a uuid; v_passed boolean; earning int; capped boolean; awards jsonb := '[]'::jsonb;
  m text; bonus int; label text := coalesce(nullif(trim(p_topic_name), ''), p_topic);
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_difficulty not in ('easy', 'medium', 'hard') then raise exception 'Bad level'; end if;
  if p_total < 1 or p_total > 30 or p_score < 0 or p_score > p_total then raise exception 'Bad score'; end if;
  v_passed := p_score * 10 >= p_total * 8;

  select count(*) into earning from practice_attempts pa
   where pa.kid_id = p_kid and pa.topic = p_topic and pa.done_on = p_today
     and exists (select 1 from point_ledger l where l.practice_id = pa.id and l.amount > 0);
  capped := earning >= 3;

  insert into practice_attempts (kid_id, level, topic, mode, difficulty, score, total, passed, seconds, details, done_on)
    values (p_kid, p_lang, p_topic, 'quiz', p_difficulty, p_score, p_total, v_passed, greatest(0, p_seconds), coalesce(p_details, '{}'::jsonb), p_today)
    returning id into a;

  if v_passed then
    m := case p_difficulty when 'easy' then 'bronze' when 'medium' then 'silver' else 'gold' end;
    insert into practice_medals (kid_id, topic, medal, attempt_id) values (p_kid, p_topic, m, a) on conflict do nothing;
    if found then
      bonus := case m when 'bronze' then 10 when 'silver' then 15 else 25 end;
      insert into point_ledger (kid_id, amount, reason, kind, practice_id)
        values (p_kid, bonus, initcap(m) || ' medal: ' || label || ' (' || initcap(p_difficulty) || ')', 'bonus', a);
      awards := awards || jsonb_build_object('reason', initcap(m) || ' medal!', 'amount', bonus, 'medal', m);
    elsif not capped then
      insert into point_ledger (kid_id, amount, reason, kind, practice_id)
        values (p_kid, 10, 'Hebrew quiz passed: ' || label || ' (' || initcap(p_difficulty) || ')', 'earn', a);
      awards := awards || jsonb_build_object('reason', 'Passed the quiz!', 'amount', 10);
    end if;
  end if;
  return jsonb_build_object('id', a, 'awards', awards, 'passed', v_passed, 'capped', capped and v_passed and jsonb_array_length(awards) = 0);
end $$;

-- ---------------------------------------------------------------------
-- Parent voice recordings for Hebrew words (shared by the whole family)
-- Files: bucket 'voices', path <family id>/<category>-<word>-<time>.<ext>
-- ---------------------------------------------------------------------
create table if not exists public.voice_recordings (
  family_id uuid not null,
  word_key text not null,      -- e.g. 'he-animals/dog'
  path text not null,
  recorded_by uuid references auth.users on delete set null,
  updated_at timestamptz not null default now(),
  primary key (family_id, word_key)
);
alter table public.voice_recordings enable row level security;
drop policy if exists voices_select on public.voice_recordings;
create policy voices_select on public.voice_recordings for select using (family_id = public.my_family());
drop policy if exists voices_write on public.voice_recordings;
create policy voices_write on public.voice_recordings for all
  using (family_id = public.family_of(auth.uid()) and not public.is_kid_login())
  with check (family_id = public.family_of(auth.uid()) and not public.is_kid_login());

insert into storage.buckets (id, name, public, file_size_limit)
values ('voices', 'voices', false, 2000000)
on conflict (id) do nothing;

create or replace function public.voice_read_ok(p_name text)
returns boolean language plpgsql stable security definer set search_path = public as $$
begin
  return (storage.foldername(p_name))[1] = my_family()::text;
exception when others then return false;
end $$;
create or replace function public.voice_write_ok(p_name text)
returns boolean language plpgsql stable security definer set search_path = public as $$
begin
  return (storage.foldername(p_name))[1] = family_of(auth.uid())::text and not is_kid_login();
exception when others then return false;
end $$;

drop policy if exists "voices read" on storage.objects;
create policy "voices read" on storage.objects for select to authenticated
  using (bucket_id = 'voices' and public.voice_read_ok(name));
drop policy if exists "voices write" on storage.objects;
create policy "voices write" on storage.objects for insert to authenticated
  with check (bucket_id = 'voices' and public.voice_write_ok(name));
drop policy if exists "voices update" on storage.objects;
create policy "voices update" on storage.objects for update to authenticated
  using (bucket_id = 'voices' and public.voice_write_ok(name));
drop policy if exists "voices delete" on storage.objects;
create policy "voices delete" on storage.objects for delete to authenticated
  using (bucket_id = 'voices' and public.voice_write_ok(name));

-- ---------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------
grant select on public.practice_learned to authenticated;
grant select, insert, update, delete on public.voice_recordings to authenticated;
grant execute on function public.finish_learn(uuid, text, text, text) to authenticated;
grant execute on function public.finish_lang(uuid, text, text, text, int, int, int, jsonb, date, text) to authenticated;
grant execute on function public.voice_read_ok(text) to authenticated;
grant execute on function public.voice_write_ok(text) to authenticated;
revoke execute on function public.finish_learn(uuid, text, text, text) from anon;
revoke execute on function public.finish_lang(uuid, text, text, text, int, int, int, jsonb, date, text) from anon;
revoke execute on function public.voice_read_ok(text) from anon;
revoke execute on function public.voice_write_ok(text) from anon;
