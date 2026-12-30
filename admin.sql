create table if not exists public.admins (user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;

create or replace function public.admin_stats() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d date; result jsonb;
begin
  if not exists (select 1 from public.admins where user_id = auth.uid()) then
    raise exception 'not allowed';
  end if;
  d := ((now() at time zone 'Africa/Maseru') - interval '6 hours')::date;
  select jsonb_build_object(
    'Users', (select count(*) from auth.users),
    'New, 24 hours', (select count(*) from auth.users where created_at > now() - interval '24 hours'),
    'New, 7 days', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'Not confirmed', (select count(*) from auth.users where email_confirmed_at is null),
    'Logged in, 7 days', (select count(*) from auth.users where last_sign_in_at > now() - interval '7 days'),
    'AI requests today', (select coalesce(sum(n), 0) from public.ai_usage where day = d),
    'Quizzes today', (select coalesce(sum(n), 0) from public.quiz_usage where day = d),
    'Saved progress', (select count(*) from public.progress),
    'Project owners', (select count(*) from public.projects),
    'On leaderboard', (select count(*) from public.leaderboard)
  ) into result;
  return jsonb_build_object('stats', result, 'users', (
    select coalesce(jsonb_agg(u), '[]'::jsonb) from (
      select email, created_at, last_sign_in_at, email_confirmed_at is not null as confirmed,
             raw_app_meta_data ->> 'provider' as provider
      from auth.users order by created_at desc limit 100
    ) u));
end $$;
revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

insert into public.admins select id from auth.users where email = 'kamohelocheele98@gmail.com' on conflict do nothing;
