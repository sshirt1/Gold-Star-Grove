-- Gold Star Groove — Version 10: Keywords (Hebrew vocabulary lists). Run after v8.sql.
-- Safe to run more than once. Only adds or updates things.

-- A parent turns Keywords on per kid.
alter table public.kids add column if not exists keywords boolean not null default false;

-- Word lists can be longer than 30 words, so allow quizzes up to 60 questions.
alter table public.practice_attempts drop constraint if exists practice_attempts_total_check;
alter table public.practice_attempts add constraint practice_attempts_total_check check (total between 1 and 60);

-- Keywords quizzes ('kw') are their own subject, so they never use up Math's daily star limit.
create or replace function public.practice_rate(p_kid uuid, p_subject text, p_today date)
returns int language sql stable security definer set search_path = public as $$
  select case when n < 4 then 100 when n < 6 then 50 else 0 end
  from (
    select count(*) as n from practice_attempts pa
     where pa.kid_id = p_kid and pa.done_on = p_today
       and (case when pa.level in ('he', 'social', 'draw', 'kw') then pa.level else 'math' end) = p_subject
       and exists (select 1 from point_ledger l where l.practice_id = pa.id and l.kind = 'earn')
  ) t
$$;
revoke execute on function public.practice_rate(uuid, text, date) from public, anon, authenticated;

-- Saves a Keywords quiz. Every word right on the first try = +5 stars, once a day
-- (across all Keywords lists). She can play as often as she likes; later perfect
-- quizzes that day are just for practice. Stars wait for a grown-up to approve.
create or replace function public.finish_keywords(
  p_kid uuid, p_topic text, p_topic_name text,
  p_score int, p_total int, p_seconds int, p_details jsonb, p_today date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a uuid; v_passed boolean; capped boolean; awards jsonb := '[]'::jsonb;
  label text := coalesce(nullif(trim(p_topic_name), ''), p_topic);
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_topic not like 'kw-%' then raise exception 'Bad word list'; end if;
  if p_total < 1 or p_total > 60 or p_score < 0 or p_score > p_total then raise exception 'Bad score'; end if;
  v_passed := p_score = p_total;
  -- Already earned today's Keywords stars? (A rejected one doesn't count.)
  capped := exists (select 1 from practice_attempts pa join point_ledger l on l.practice_id = pa.id
    where pa.kid_id = p_kid and pa.level = 'kw' and pa.done_on = p_today and l.kind = 'earn' and l.status <> 'rejected');

  insert into practice_attempts (kid_id, level, topic, mode, score, total, passed, seconds, details, done_on)
    values (p_kid, 'kw', p_topic, 'quiz', p_score, p_total, v_passed, greatest(0, p_seconds), coalesce(p_details, '{}'::jsonb), p_today)
    returning id into a;

  if v_passed and not capped then
    insert into point_ledger (kid_id, amount, reason, kind, practice_id)
      values (p_kid, 5, 'Keywords: ' || label || ' (' || p_score || '/' || p_total || ' · perfect)', 'earn', a);
    awards := awards || jsonb_build_object('reason', 'Every word right!', 'amount', 5);
  end if;
  return jsonb_build_object('id', a, 'awards', awards, 'passed', v_passed, 'capped', v_passed and capped, 'rate', 100, 'subject_done', false);
end $$;
revoke execute on function public.finish_keywords(uuid, text, text, int, int, int, jsonb, date) from public, anon;
grant execute on function public.finish_keywords(uuid, text, text, int, int, int, jsonb, date) to authenticated;
