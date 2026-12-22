alter table public.events add column if not exists team boolean not null default false;
alter table public.projects add column if not exists team boolean not null default true;
alter table public.projects add column if not exists owner uuid default auth.uid() references public.profiles on delete cascade;
alter table public.goals add column if not exists assignee uuid references public.profiles on delete cascade;
drop policy if exists proprio on public.events;
create policy proprio on public.events for all to authenticated using (public.is_active() and owner = auth.uid())
with check (public.is_active() and owner = auth.uid() and (not team or public.is_admin()));
drop policy if exists equipe on public.events;
create policy equipe on public.events for select to authenticated using (team and public.is_active());
drop policy if exists ler on public.projects;
create policy ler on public.projects for select to authenticated using (public.is_active() and (team or owner = auth.uid()));
drop policy if exists gerir on public.projects;
create policy gerir on public.projects for all to authenticated
using (public.is_active() and ((not team and owner = auth.uid()) or (team and public.is_admin())))
with check (public.is_active() and ((not team and owner = auth.uid()) or (team and public.is_admin())));
drop policy if exists ler on public.goals;
create policy ler on public.goals for select to authenticated using (public.is_admin() or (public.is_active() and (assignee is null or assignee = auth.uid())));
-- Funcionário só conclui/reabre tarefa; editar e excluir passam pelo servidor (admin).
revoke update, delete on public.tasks from authenticated;
grant update (done_at) on public.tasks to authenticated;
