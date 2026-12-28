create table if not exists public.daily_challenges (day date primary key, items jsonb not null);
alter table public.daily_challenges enable row level security;

create or replace function public.get_challenges() returns jsonb
language sql security definer set search_path = '' as $$
  select jsonb_build_object('day', d, 'items', (select items from public.daily_challenges where day = d))
  from (select ((now() at time zone 'Africa/Maseru') - interval '6 hours')::date as d) x;
$$;

create or replace function public.save_challenges(p_secret text, p_items jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d date := ((now() at time zone 'Africa/Maseru') - interval '6 hours')::date;
begin
  if auth.uid() is null or not exists (select 1 from public.app_secret where value = p_secret) then
    raise exception 'not allowed';
  end if;
  insert into public.daily_challenges values (d, p_items) on conflict do nothing;
  return public.get_challenges();
end $$;
revoke execute on function public.get_challenges(), public.save_challenges(text, jsonb) from public, anon;
grant execute on function public.get_challenges(), public.save_challenges(text, jsonb) to authenticated;
