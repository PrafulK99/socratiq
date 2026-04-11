create table if not exists public.users (
  id uuid primary key,
  email text unique not null,
  name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  last_login timestamptz not null default now()
);

alter table public.users enable row level security;

create policy if not exists "Users are readable by authenticated users"
  on public.users
  for select
  to authenticated
  using (true);

create policy if not exists "Users can upsert own record"
  on public.users
  for all
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
