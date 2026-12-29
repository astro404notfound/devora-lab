create or replace function public.use_ai_credits(p_cost int) returns int
language plpgsql security definer set search_path = '' as $$
declare d date; mine int; total int;
begin
  if auth.uid() is null or p_cost is null or p_cost < 1 or p_cost > 3 then return -1; end if;
  d := ((now() at time zone 'Africa/Maseru') - interval '6 hours')::date;
  perform pg_advisory_xact_lock(4242);
  select coalesce(sum(n), 0) into mine from public.ai_usage where day = d and user_id = auth.uid();
  select coalesce(sum(n), 0) into total from public.ai_usage where day = d;
  if mine + p_cost > 10 or total + p_cost > 200 then return -1; end if;
  insert into public.ai_usage values (auth.uid(), d, p_cost)
  on conflict (user_id, day) do update set n = public.ai_usage.n + excluded.n;
  return 10 - mine - p_cost;
end $$;
revoke execute on function public.use_ai_credits(int) from public, anon;
grant execute on function public.use_ai_credits(int) to authenticated;
