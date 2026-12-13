-- Gold Star Grove v8: fairer quiz stars (run after v7.sql).
-- One table for every quiz: stars per right answer by how hard the material is,
-- plus a small bonus for passing (80%). At least half right is needed to earn.
-- Computation (math) is worth more than memorization (Hebrew, Social).
-- Each quiz now makes ONE approval line with the score in it; medals stay separate.

create or replace function public.quiz_star_value(p_level text, p_difficulty text)
returns numeric language sql immutable as $$
  select case
    when p_level = 'k'   then 0.5
    when p_level = 'g1'  then 0.6
    when p_level = 'g5h' then 0.75
    when p_level = 'he' then case p_difficulty when 'hard' then 0.4 when 'medium' then 0.3 else 0.25 end
    -- Social scores only its 7 pick-an-answer questions, so each is worth a bit more.
    when p_level = 'social' then case p_difficulty when 'hard' then 0.6 when 'medium' then 0.45 else 0.4 end
    else 0.5 end
$$;

create or replace function public.quiz_pass_bonus(p_level text)
returns int language sql immutable as $$
  select case when p_level in ('he', 'social') then 1 else 2 end
$$;

-- Stars for one quiz at a given daily rate (100 = full, 50 = half).
create or replace function public.quiz_stars(p_level text, p_difficulty text, p_score int, p_total int, p_rate int)
returns int language sql immutable as $$
  select case when p_score * 2 < p_total or p_rate <= 0 then 0 else
    round(p_score * quiz_star_value(p_level, p_difficulty) * p_rate / 100.0)::int
    + case when p_score * 10 >= p_total * 8 then round(quiz_pass_bonus(p_level) * p_rate / 100.0)::int else 0 end
  end
$$;

create or replace function public.finish_practice(p_kid uuid, p_level text, p_topic text, p_mode text, p_score integer, p_total integer, p_seconds integer, p_details jsonb, p_today date, p_topic_name text)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare
  a uuid; v_passed boolean; earning int; passes int; awards jsonb := '[]'::jsonb;
  medals text[] := '{}'; m text; bonus int; capped boolean; rate int; amt int; pb int;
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

  if not capped then
    amt := quiz_stars(p_level, null, p_score, p_total, rate);
    if amt > 0 then
      pb := case when v_passed then round(quiz_pass_bonus(p_level) * rate / 100.0)::int else 0 end;
      insert into point_ledger (kid_id, amount, reason, kind, practice_id)
        values (p_kid, amt, 'Practice: ' || label || ' (' || p_score || '/' || p_total
          || case when v_passed then ' · passed' else '' end || half || ')', 'earn', a);
      awards := awards || jsonb_build_object('reason', p_score || ' right answers' || half, 'amount', amt - pb);
      if pb > 0 then awards := awards || jsonb_build_object('reason', 'Passed the quiz!' || half, 'amount', pb); end if;
    end if;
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
end $function$;

create or replace function public.finish_lang(p_kid uuid, p_lang text, p_topic text, p_difficulty text, p_score integer, p_total integer, p_seconds integer, p_details jsonb, p_today date, p_topic_name text)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare
  a uuid; v_passed boolean; earning int; capped boolean; awards jsonb := '[]'::jsonb;
  m text; bonus int; rate int; amt int; pb int; label text := coalesce(nullif(trim(p_topic_name), ''), p_topic);
  subj text := case when p_lang = 'social' then 'Social quiz: ' else 'Hebrew quiz: ' end;
  half text;
begin
  if not can_access_kid(p_kid) then raise exception 'Not allowed'; end if;
  if p_lang not in ('he', 'social') then raise exception 'Bad subject'; end if;
  if p_difficulty not in ('easy', 'medium', 'hard') then raise exception 'Bad level'; end if;
  if p_total < 1 or p_total > 30 or p_score < 0 or p_score > p_total then raise exception 'Bad score'; end if;
  v_passed := p_score * 10 >= p_total * 8;

  select count(*) into earning from practice_attempts pa
   where pa.kid_id = p_kid and pa.topic = p_topic and pa.done_on = p_today
     and exists (select 1 from point_ledger l where l.practice_id = pa.id and l.kind = 'earn');
  capped := earning >= 3;
  rate := practice_rate(p_kid, p_lang, p_today);
  half := case when rate = 50 then ' · half stars' else '' end;

  insert into practice_attempts (kid_id, level, topic, mode, difficulty, score, total, passed, seconds, details, done_on)
    values (p_kid, p_lang, p_topic, 'quiz', p_difficulty, p_score, p_total, v_passed, greatest(0, p_seconds), coalesce(p_details, '{}'::jsonb), p_today)
    returning id into a;

  if not capped then
    amt := quiz_stars(p_lang, p_difficulty, p_score, p_total, rate);
    if amt > 0 then
      pb := case when v_passed then round(quiz_pass_bonus(p_lang) * rate / 100.0)::int else 0 end;
      insert into point_ledger (kid_id, amount, reason, kind, practice_id)
        values (p_kid, amt, subj || label || ' (' || initcap(p_difficulty) || ' · ' || p_score || '/' || p_total
          || case when v_passed then ' · passed' else '' end || half || ')', 'earn', a);
      awards := awards || jsonb_build_object('reason', p_score || ' right answers' || half, 'amount', amt - pb);
      if pb > 0 then awards := awards || jsonb_build_object('reason', 'Passed the quiz!' || half, 'amount', pb); end if;
    end if;
  end if;

  if v_passed then
    m := case p_difficulty when 'easy' then 'bronze' when 'medium' then 'silver' else 'gold' end;
    insert into practice_medals (kid_id, topic, medal, attempt_id) values (p_kid, p_topic, m, a) on conflict do nothing;
    if found then
      bonus := case m when 'bronze' then 10 when 'silver' then 15 else 25 end;
      insert into point_ledger (kid_id, amount, reason, kind, practice_id)
        values (p_kid, bonus, initcap(m) || ' medal: ' || label || ' (' || initcap(p_difficulty) || ')', 'bonus', a);
      awards := awards || jsonb_build_object('reason', initcap(m) || ' medal!', 'amount', bonus, 'medal', m);
    end if;
  end if;
  return jsonb_build_object('id', a, 'awards', awards, 'passed', v_passed, 'capped', capped and p_score * 2 >= p_total,
    'rate', rate, 'subject_done', not capped and rate = 0 and p_score * 2 >= p_total);
end $function$;

revoke execute on function public.quiz_star_value(text, text), public.quiz_pass_bonus(text), public.quiz_stars(text, text, int, int, int) from public, anon;
grant execute on function public.quiz_star_value(text, text), public.quiz_pass_bonus(text), public.quiz_stars(text, text, int, int, int) to authenticated;
