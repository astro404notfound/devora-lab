create table if not exists public.reports (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null check (kind in ('Bug', 'Idea', 'Other')),
  message text not null check (char_length(message) between 5 and 1000),
  page text check (char_length(page) <= 200),
  device text check (char_length(device) <= 300),
  fixed boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
create policy "send own report" on public.reports for insert to authenticated with check (auth.uid() = user_id);

create or replace function public.limit_reports() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reports where user_id = auth.uid() and created_at > now() - interval '1 day') >= 5 then
    raise exception 'daily limit';
  end if;
  new.created_at := now();
  new.fixed := false;
  return new;
end $$;
create or replace trigger reports_limit before insert on public.reports for each row execute function public.limit_reports();

create or replace function public.admin_reports() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.admins where user_id = auth.uid()) then raise exception 'not allowed'; end if;
  return (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
    select r.id, r.kind, r.message, r.page, r.device, r.fixed, r.created_at, u.email
    from public.reports r join auth.users u on u.id = r.user_id
    order by r.fixed, r.created_at desc limit 100) x);
end $$;

create or replace function public.admin_mark(p_id bigint, p_fixed boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.admins where user_id = auth.uid()) then raise exception 'not allowed'; end if;
  update public.reports set fixed = p_fixed where id = p_id;
end $$;
revoke execute on function public.admin_reports(), public.admin_mark(bigint, boolean) from public, anon;
grant execute on function public.admin_reports(), public.admin_mark(bigint, boolean) to authenticated;
