create table public.ai_usage (
  user_id uuid not null,
  day date not null,
  used int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;

-- Returns questions left today, or -1 if none. Day starts 6am Lesotho time.
create or replace function public.use_credit() returns int
language plpgsql security definer set search_path = '' as $$
declare
  d date := ((now() at time zone 'Africa/Maseru') - interval '6 hours')::date;
  mine int;
  everyone int;
begin
  if auth.uid() is null then return -1; end if;
  perform pg_advisory_xact_lock(727001);
  select coalesce(sum(used), 0) into everyone from public.ai_usage where day = d;
  select used into mine from public.ai_usage where user_id = auth.uid() and day = d;
  mine := coalesce(mine, 0);
  if mine >= 10 or everyone >= 200 then return -1; end if;
  insert into public.ai_usage values (auth.uid(), d, 1)
    on conflict (user_id, day) do update set used = public.ai_usage.used + 1;
  return 9 - mine;
end $$;
revoke execute on function public.use_credit() from public, anon;
grant execute on function public.use_credit() to authenticated;
