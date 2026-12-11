-- =====================================================================
-- Gold Star Grove — Version 6: Social skills practice
-- Run after schema.sql and v2–v5. Only adds/replaces things; safe to re-run.
--   * kids.social: a parent turns the Social skills subject on per kid
--   * Social quizzes use the same rewards as Hebrew (medals, +10 later passes,
--     3 star quizzes per unit per day) and their OWN daily subject limit
--   * Learn lessons: +2 stars the first time per unit and level
-- Typed answers are saved in practice_attempts.details for parents to read.
-- =====================================================================

alter table public.kids add column if not exists social boolean not null default false;

-- Each subject (math, Hebrew, social) has its own daily star limit.
create or replace function public.practice_rate(p_kid uuid, p_subject text, p_today date)
returns int language sql stable security definer set search_path = public as $$
  select case when n < 4 then 100 when n < 6 then 50 else 0 end
  from (
    select count(*) as n from practice_attempts pa
     where pa.kid_id = p_kid and pa.done_on = p_today
       and (case when pa.level in ('he', 'social') then pa.level else 'math' end) = p_subject
       and exists (select 1 from point_ledger l where l.practice_id = pa.id and l.kind = 'earn')
  ) t
$$;
revoke execute on function public.practice_rate(uuid, text, date) from public, anon, authenticated;

create or replace function public.finish_learn(p_kid uuid, p_topic text, p_difficulty text, p_topic_name text)
returns int language plpgsql security definer set search_path = public as $$
declare label text := coalesce(nullif(trim(p_topic_name), ''), p_topic);
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_difficulty not in ('easy', 'medium', 'hard') then raise exception 'Bad level'; end if;
  insert into practice_learned (kid_id, topic, difficulty) values (p_kid, p_topic, p_difficulty) on conflict do nothing;
  if not found then return 0; end if;
  insert into point_ledger (kid_id, amount, reason, kind)
    values (p_kid, 2,
      case when p_topic like 'soc-%' then 'Finished the lesson — ' else 'Hebrew: heard all the words — ' end
        || label || ' (' || initcap(p_difficulty) || ')', 'earn');
  return 2;
end $$;

create or replace function public.finish_lang(
  p_kid uuid, p_lang text, p_topic text, p_difficulty text, p_score int, p_total int,
  p_seconds int, p_details jsonb, p_today date, p_topic_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a uuid; v_passed boolean; earning int; capped boolean; awards jsonb := '[]'::jsonb;
  m text; bonus int; rate int; amt int; label text := coalesce(nullif(trim(p_topic_name), ''), p_topic);
  subj text := case when p_lang = 'social' then 'Quiz passed: ' else 'Hebrew quiz passed: ' end;
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_lang not in ('he', 'social') then raise exception 'Bad subject'; end if;
  if p_difficulty not in ('easy', 'medium', 'hard') then raise exception 'Bad level'; end if;
  if p_total < 1 or p_total > 30 or p_score < 0 or p_score > p_total then raise exception 'Bad score'; end if;
  v_passed := p_score * 10 >= p_total * 8;

  select count(*) into earning from practice_attempts pa
   where pa.kid_id = p_kid and pa.topic = p_topic and pa.done_on = p_today
     and exists (select 1 from point_ledger l where l.practice_id = pa.id and l.amount > 0);
  capped := earning >= 3;
  rate := practice_rate(p_kid, p_lang, p_today);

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
        values (p_kid, amt, subj || label || ' (' || initcap(p_difficulty)
          || case when rate = 50 then ' · half stars' else '' end || ')', 'earn', a);
      awards := awards || jsonb_build_object('reason', 'Passed the quiz!' || case when rate = 50 then ' (half stars)' else '' end, 'amount', amt);
    end if;
  end if;
  return jsonb_build_object('id', a, 'awards', awards, 'passed', v_passed,
    'capped', capped and v_passed and jsonb_array_length(awards) = 0,
    'rate', rate, 'subject_done', not capped and rate = 0 and v_passed and jsonb_array_length(awards) = 0);
end $$;
