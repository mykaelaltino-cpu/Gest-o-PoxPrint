create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null, full_name text not null, phone text, job_title text, sector text,
  role text not null default 'employee' check (role in ('admin','employee')),
  active boolean not null default true, created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create function public.is_admin() returns boolean language sql security definer set search_path = '' as
$$ select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin' and active) $$;
-- Somente leitura para usuários; escrita apenas pelo servidor (service role).
create policy "ler perfil" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());

grant usage on schema public to authenticated, service_role;
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
