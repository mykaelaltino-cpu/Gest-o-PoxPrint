create function public.is_active() returns boolean language sql security definer set search_path = '' as
$$ select exists(select 1 from public.profiles where id = auth.uid() and active) $$;
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 200),
  assignee uuid not null references public.profiles on delete cascade,
  priority text not null default 'media' check (priority in ('alta','media','baixa')),
  due date not null, done_at timestamptz, created_at timestamptz not null default now()
);
alter table public.tasks enable row level security;
create policy "tarefas" on public.tasks for all to authenticated
using (public.is_admin() or (public.is_active() and assignee = auth.uid()))
with check (public.is_admin() or (public.is_active() and assignee = auth.uid()));
