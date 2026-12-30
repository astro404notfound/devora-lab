create table if not exists public.projects (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  data jsonb not null default '{}' check (pg_column_size(data) < 500000)
);
alter table public.projects enable row level security;
create policy "own projects" on public.projects for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
