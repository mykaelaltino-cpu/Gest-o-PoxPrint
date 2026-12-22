create table if not exists public.notifications (id bigint generated always as identity primary key, user_id uuid not null references public.profiles on delete cascade, title text not null, url text not null, read boolean not null default false, sent boolean not null default false, created_at timestamptz not null default now());
create table if not exists public.push_subscriptions (endpoint text primary key, user_id uuid not null references public.profiles on delete cascade, sub jsonb not null);
create table if not exists public.clients (id uuid primary key default gen_random_uuid(), name text not null, phone text);
create table if not exists public.orders (id uuid primary key default gen_random_uuid(), client_id uuid not null references public.clients, service text not null, due date not null, stage text not null default 'Orçamento' check (stage in ('Orçamento','Arte','Aprovação','Impressão','Acabamento','Entrega')), art_path text, art_ok boolean not null default false, created_at timestamptz not null default now());
create table if not exists public.order_money (order_id uuid primary key references public.orders on delete cascade, total numeric(12,2) not null default 0 check (total >= 0), paid numeric(12,2) not null default 0 check (paid >= 0));
alter table public.notifications enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.clients enable row level security;
alter table public.orders enable row level security;
alter table public.order_money enable row level security;
drop policy if exists ver on public.notifications;
create policy ver on public.notifications for all to authenticated using (user_id = auth.uid() and public.is_active()) with check (user_id = auth.uid());
drop policy if exists ler on public.clients;
create policy ler on public.clients for select to authenticated using (public.is_active());
drop policy if exists gerir on public.clients;
create policy gerir on public.clients for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists ler on public.orders;
create policy ler on public.orders for select to authenticated using (public.is_active());
drop policy if exists criar on public.orders;
create policy criar on public.orders for insert to authenticated with check (public.is_admin());
drop policy if exists etapa on public.orders;
create policy etapa on public.orders for update to authenticated using (public.is_active()) with check (public.is_active());
drop policy if exists financeiro on public.order_money;
create policy financeiro on public.order_money for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.notifications, public.push_subscriptions, public.clients, public.orders, public.order_money from anon, authenticated;
grant select, update (read) on public.notifications to authenticated;
grant select, insert, update, delete on public.clients, public.order_money to authenticated;
grant select, insert, update (stage) on public.orders to authenticated;
grant all on public.notifications, public.push_subscriptions, public.clients, public.orders, public.order_money to service_role;
create or replace function public.check_art() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.stage is distinct from old.stage and new.stage in ('Impressão','Acabamento','Entrega') and not new.art_ok then raise exception 'arte nao aprovada'; end if;
  return new;
end $$;
drop trigger if exists arte on public.orders;
create trigger arte before update on public.orders for each row execute function public.check_art();
create or replace function public.notify() returns trigger language plpgsql security definer set search_path = '' as $$
declare r jsonb := to_jsonb(new); target uuid; everyone boolean := false;
begin
  if tg_table_name = 'tasks' then target := (r->>'assignee')::uuid;
  elsif tg_table_name = 'goals' then target := (r->>'assignee')::uuid; everyone := target is null;
  else everyone := coalesce((r->>'team')::boolean, false); end if;
  insert into public.notifications (user_id, title, url)
  select id, case tg_table_name when 'tasks' then 'Nova tarefa: ' when 'goals' then 'Nova meta: ' when 'events' then 'Agenda: ' else 'Novo projeto: ' end || (r->>'title'),
    case tg_table_name when 'tasks' then '/tarefas' when 'goals' then '/metas' when 'events' then '/agenda' else '/projetos' end
  from public.profiles where active and (everyone or id = target) and id is distinct from auth.uid();
  return new;
end $$;
drop trigger if exists aviso on public.tasks; create trigger aviso after insert on public.tasks for each row execute function public.notify();
drop trigger if exists aviso on public.goals; create trigger aviso after insert on public.goals for each row execute function public.notify();
drop trigger if exists aviso on public.events; create trigger aviso after insert on public.events for each row execute function public.notify();
drop trigger if exists aviso on public.projects; create trigger aviso after insert on public.projects for each row execute function public.notify();
insert into storage.buckets (id, name, public, file_size_limit) values ('artes', 'artes', false, 26214400) on conflict (id) do nothing;
