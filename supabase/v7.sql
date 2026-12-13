-- Gold Star Groove — Version 7: Drawing.
-- Safe to run more than once. Only adds things.

-- A parent turns Drawing on per kid.
alter table public.kids add column if not exists drawing boolean not null default false;

-- Drawing gets its own daily star limit (4 full, then 2 half), like Hebrew and Social.
create or replace function public.practice_rate(p_kid uuid, p_subject text, p_today date)
returns int language sql stable security definer set search_path = public as $$
  select case when n < 4 then 100 when n < 6 then 50 else 0 end
  from (
    select count(*) as n from practice_attempts pa
     where pa.kid_id = p_kid and pa.done_on = p_today
       and (case when pa.level in ('he', 'social', 'draw') then pa.level else 'math' end) = p_subject
       and exists (select 1 from point_ledger l where l.practice_id = pa.id and l.kind = 'earn')
  ) t
$$;
revoke execute on function public.practice_rate(uuid, text, date) from public, anon, authenticated;

-- Saves a drawing (its strokes are in p_details) and hands out stars, pending a grown-up:
--   first time finishing a lesson: its medal (Easy 🥉 +10, Medium 🥈 +15, Hard 🥇 +25), always;
--   drawing it again: +5 (max 3 per lesson per day, and the subject's daily limit applies);
--   free drawing ('draw-free'): saved to the gallery, no stars.
-- p_score / p_total = steps traced well / steps (0/1 for free drawing).
create or replace function public.finish_draw(
  p_kid uuid, p_topic text, p_difficulty text, p_topic_name text,
  p_score int, p_total int, p_seconds int, p_details jsonb, p_today date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a uuid; earning int; capped boolean; rate int; amt int; m text; bonus int;
  awards jsonb := '[]'::jsonb; label text := coalesce(nullif(trim(p_topic_name), ''), p_topic);
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_topic not like 'draw-%' then raise exception 'Bad lesson'; end if;
  if p_difficulty not in ('easy', 'medium', 'hard', 'free') then raise exception 'Bad level'; end if;
  if p_total < 1 or p_total > 30 or p_score < 0 or p_score > p_total then raise exception 'Bad score'; end if;
  if octet_length(coalesce(p_details, '{}'::jsonb)::text) > 600000 then raise exception 'Drawing too big'; end if;

  select count(*) into earning from practice_attempts pa
   where pa.kid_id = p_kid and pa.topic = p_topic and pa.done_on = p_today
     and exists (select 1 from point_ledger l where l.practice_id = pa.id and l.amount > 0);
  capped := earning >= 3;
  rate := practice_rate(p_kid, 'draw', p_today);

  insert into practice_attempts (kid_id, level, topic, mode, difficulty, score, total, passed, seconds, details, done_on)
    values (p_kid, 'draw', p_topic, 'quiz', p_difficulty, p_score, p_total, true, greatest(0, p_seconds), coalesce(p_details, '{}'::jsonb), p_today)
    returning id into a;

  if p_difficulty = 'free' then
    return jsonb_build_object('id', a, 'awards', awards, 'passed', true, 'capped', false, 'rate', rate, 'subject_done', false);
  end if;

  m := case p_difficulty when 'easy' then 'bronze' when 'medium' then 'silver' else 'gold' end;
  insert into practice_medals (kid_id, topic, medal, attempt_id) values (p_kid, p_topic, m, a) on conflict do nothing;
  if found then
    bonus := case m when 'bronze' then 10 when 'silver' then 15 else 25 end;
    insert into point_ledger (kid_id, amount, reason, kind, practice_id)
      values (p_kid, bonus, 'Drawing lesson: ' || label || ' (first time)', 'bonus', a);
    awards := awards || jsonb_build_object('reason', initcap(m) || ' medal: new drawing!', 'amount', bonus, 'medal', m);
  elsif not capped and rate > 0 then
    amt := ceil(5 * rate / 100.0);
    insert into point_ledger (kid_id, amount, reason, kind, practice_id)
      values (p_kid, amt, 'Drawing: ' || label || case when rate = 50 then ' (half stars)' else '' end, 'earn', a);
    awards := awards || jsonb_build_object('reason', 'Drew it again!' || case when rate = 50 then ' (half stars)' else '' end, 'amount', amt);
  end if;
  return jsonb_build_object('id', a, 'awards', awards, 'passed', true,
    'capped', capped and jsonb_array_length(awards) = 0,
    'rate', rate, 'subject_done', not capped and rate = 0 and jsonb_array_length(awards) = 0);
end $$;
revoke execute on function public.finish_draw(uuid, text, text, text, int, int, int, jsonb, date) from public, anon;
grant execute on function public.finish_draw(uuid, text, text, text, int, int, int, jsonb, date) to authenticated;
