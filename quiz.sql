create table if not exists public.quiz_sets (day date, topic text, slot int, questions jsonb, primary key (day, topic, slot));
create table if not exists public.quiz_usage (user_id uuid references auth.users on delete cascade, day date, topic text, n int not null, primary key (user_id, day, topic));
create table if not exists public.app_secret (value text);
alter table public.quiz_sets enable row level security;
alter table public.quiz_usage enable row level security;
alter table public.app_secret enable row level security;
create policy "read own quizzes" on public.quiz_usage for select to authenticated using (auth.uid() = user_id);

create or replace function public.quiz_next(p_topic text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d date := ((now() at time zone 'Africa/Maseru') - interval '6 hours')::date; used int;
begin
  select coalesce(max(n), 0) into used from public.quiz_usage where user_id = auth.uid() and day = d and topic = p_topic;
  return jsonb_build_object('used', used, 'slot', used + 1, 'questions',
    (select questions from public.quiz_sets where day = d and topic = p_topic and slot = used + 1));
end $$;

create or replace function public.quiz_take(p_secret text, p_topic text, p_questions jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d date := ((now() at time zone 'Africa/Maseru') - interval '6 hours')::date; used int;
begin
  if auth.uid() is null or not exists (select 1 from public.app_secret where value = p_secret) then
    raise exception 'not allowed';
  end if;
  perform pg_advisory_xact_lock(4243);
  select coalesce(max(n), 0) into used from public.quiz_usage where user_id = auth.uid() and day = d and topic = p_topic;
  if used >= 5 then return null; end if;
  insert into public.quiz_sets values (d, p_topic, used + 1, p_questions) on conflict do nothing;
  insert into public.quiz_usage values (auth.uid(), d, p_topic, used + 1)
    on conflict (user_id, day, topic) do update set n = excluded.n;
  return jsonb_build_object('left', 4 - used, 'questions',
    (select questions from public.quiz_sets where day = d and topic = p_topic and slot = used + 1));
end $$;
revoke execute on function public.quiz_next(text), public.quiz_take(text, text, jsonb) from public, anon;
grant execute on function public.quiz_next(text), public.quiz_take(text, text, jsonb) to authenticated;
