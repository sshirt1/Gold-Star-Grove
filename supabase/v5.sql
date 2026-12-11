-- =====================================================================
-- Gold Star Grove — Version 5
-- Timed chores (e.g. 5-minute clean up), 1st grade math (no schema
-- change needed), and a daily star limit per practice subject.
-- Run after schema.sql, v2.sql, v3.sql and v4.sql. Safe to run again.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Timed chores: the kid runs a countdown, and the chore checks itself
-- off when the timer reaches zero.
-- ---------------------------------------------------------------------
alter table public.chores add column if not exists timer_minutes int;
alter table public.chores drop constraint if exists chores_timer_minutes_check;
alter table public.chores add constraint chores_timer_minutes_check
  check (timer_minutes is null or timer_minutes between 1 and 60);

-- ---------------------------------------------------------------------
-- Daily star limit per subject (math, Hebrew), on top of the existing
-- limit of 3 star quizzes per topic per day:
--   star quizzes 1-4 today: full stars
--   star quizzes 5-6 today: half stars (rounded up)
--   after that: no quiz stars until tomorrow (medals still pay, once each)
-- A "star quiz" is one that earned regular quiz stars (not only a medal).
-- ---------------------------------------------------------------------
create or replace function public.practice_rate(p_kid uuid, p_subject text, p_today date)
returns int language sql stable security definer set search_path = public as $$
  select case when n < 4 then 100 when n < 6 then 50 else 0 end
  from (
    select count(*) as n from practice_attempts pa
     where pa.kid_id = p_kid and pa.done_on = p_today
       and (case when pa.level = 'he' then 'he' else 'math' end) = p_subject
       and exists (select 1 from point_ledger l where l.practice_id = pa.id and l.kind = 'earn')
  ) t
$$;

create or replace function public.finish_practice(
  p_kid uuid, p_level text, p_topic text, p_mode text, p_score int, p_total int,
  p_seconds int, p_details jsonb, p_today date, p_topic_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a uuid; v_passed boolean; earning int; passes int; awards jsonb := '[]'::jsonb;
  medals text[] := '{}'; m text; bonus int; capped boolean; rate int; amt int;
  label text := coalesce(nullif(trim(p_topic_name), ''), p_topic);
  half text;
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_total < 1 or p_total > 30 or p_score < 0 or p_score > p_total then raise exception 'Bad score'; end if;
  if p_mode not in ('quiz', 'challenge') then raise exception 'Bad mode'; end if;
  v_passed := p_score * 10 >= p_total * 8;

  select count(*) into earning from practice_attempts pa
   where pa.kid_id = p_kid and pa.topic = p_topic and pa.done_on = p_today
     and exists (select 1 from point_ledger l where l.practice_id = pa.id and l.kind = 'earn');
  capped := earning >= 3;
  rate := practice_rate(p_kid, 'math', p_today);
  half := case when rate = 50 then ' · half stars' else '' end;

  insert into practice_attempts (kid_id, level, topic, mode, score, total, passed, seconds, details, done_on)
    values (p_kid, p_level, p_topic, p_mode, p_score, p_total, v_passed, greatest(0, p_seconds), coalesce(p_details, '{}'::jsonb), p_today)
    returning id into a;

  if not capped and rate > 0 and p_score > 0 then
    amt := ceil(p_score * rate / 100.0);
    insert into point_ledger (kid_id, amount, reason, kind, practice_id)
      values (p_kid, amt, 'Practice: ' || label || ' (' || p_score || '/' || p_total || half || ')', 'earn', a);
    awards := awards || jsonb_build_object('reason', p_score || ' right answers' || half, 'amount', amt);
  end if;
  if not capped and rate > 0 and v_passed then
    amt := ceil(5 * rate / 100.0);
    insert into point_ledger (kid_id, amount, reason, kind, practice_id)
      values (p_kid, amt, 'Quiz passed: ' || label || half, 'bonus', a);
    awards := awards || jsonb_build_object('reason', 'Passed the quiz!' || half, 'amount', amt);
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
  return jsonb_build_object('id', a, 'awards', awards, 'passed', v_passed, 'capped', capped,
    'rate', rate, 'subject_done', not capped and rate = 0);
end $$;

create or replace function public.finish_lang(
  p_kid uuid, p_lang text, p_topic text, p_difficulty text, p_score int, p_total int,
  p_seconds int, p_details jsonb, p_today date, p_topic_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a uuid; v_passed boolean; earning int; capped boolean; awards jsonb := '[]'::jsonb;
  m text; bonus int; rate int; amt int; label text := coalesce(nullif(trim(p_topic_name), ''), p_topic);
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_difficulty not in ('easy', 'medium', 'hard') then raise exception 'Bad level'; end if;
  if p_total < 1 or p_total > 30 or p_score < 0 or p_score > p_total then raise exception 'Bad score'; end if;
  v_passed := p_score * 10 >= p_total * 8;

  select count(*) into earning from practice_attempts pa
   where pa.kid_id = p_kid and pa.topic = p_topic and pa.done_on = p_today
     and exists (select 1 from point_ledger l where l.practice_id = pa.id and l.amount > 0);
  capped := earning >= 3;
  rate := practice_rate(p_kid, 'he', p_today);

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
    elsif not capped and rate > 0 then
      amt := ceil(10 * rate / 100.0);
      insert into point_ledger (kid_id, amount, reason, kind, practice_id)
        values (p_kid, amt, 'Hebrew quiz passed: ' || label || ' (' || initcap(p_difficulty)
          || case when rate = 50 then ' · half stars' else '' end || ')', 'earn', a);
      awards := awards || jsonb_build_object('reason', 'Passed the quiz!' || case when rate = 50 then ' (half stars)' else '' end, 'amount', amt);
    end if;
  end if;
  return jsonb_build_object('id', a, 'awards', awards, 'passed', v_passed,
    'capped', capped and v_passed and jsonb_array_length(awards) = 0,
    'rate', rate, 'subject_done', not capped and rate = 0 and v_passed and jsonb_array_length(awards) = 0);
end $$;

-- Only used inside finish_practice / finish_lang (the app works out the same thing from the ledger).
revoke execute on function public.practice_rate(uuid, text, date) from public, anon, authenticated;
