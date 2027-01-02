create table if not exists public.certificates (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  course text not null,
  cert_no bigint generated always as identity,
  issued_at timestamptz not null default now(),
  primary key (user_id, course)
);
alter table public.certificates add column if not exists cert_no bigint generated always as identity;
alter table public.certificates enable row level security;
drop policy if exists "read own certificates" on public.certificates;
create policy "read own certificates" on public.certificates for select to authenticated using (auth.uid() = user_id);

create or replace function public.issue_certificate(p_course text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare need int; done int; name text; existing timestamptz; number_out bigint;
begin
  if p_course not in ('html', 'css', 'js', 'python', 'bash', 'git', 'deploy') then
    return jsonb_build_object('ok', false, 'error', 'Unknown course');
  end if;
  need := case when p_course in ('html', 'css', 'js', 'python') then 20 else 10 end;
  select coalesce(jsonb_array_length(data -> 'done' -> p_course), 0) into done
    from public.progress where user_id = auth.uid();
  if coalesce(done, 0) < need then
    return jsonb_build_object('ok', false, 'error', format('%s of %s topics done', coalesce(done, 0), need));
  end if;
  insert into public.certificates (user_id, course) values (auth.uid(), p_course)
    on conflict (user_id, course) do nothing;
  select issued_at, cert_no into existing, number_out from public.certificates where user_id = auth.uid() and course = p_course;
  select coalesce(raw_user_meta_data ->> 'full_name', split_part(email, '@', 1)) into name
    from auth.users where id = auth.uid();
  return jsonb_build_object('ok', true, 'name', name, 'issued_at', existing, 'cert_no', number_out);
end $$;
revoke execute on function public.issue_certificate(text) from public, anon;
grant execute on function public.issue_certificate(text) to authenticated;
