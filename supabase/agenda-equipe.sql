alter table public.events add column if not exists team boolean not null default false;
drop policy if exists proprio on public.events;
create policy proprio on public.events for all to authenticated
using (public.is_active() and owner = auth.uid())
with check (public.is_active() and owner = auth.uid() and (not team or public.is_admin()));
drop policy if exists equipe on public.events;
create policy equipe on public.events for select to authenticated using (team and public.is_active());
