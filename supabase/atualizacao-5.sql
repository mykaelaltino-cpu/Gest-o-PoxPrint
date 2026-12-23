create or replace function public.notify_extra() returns trigger language plpgsql security definer set search_path = '' as $$
declare msg text; link text; admins boolean := false; target uuid;
begin
  if tg_table_name = 'orders' then
    link := '/pedidos/' || new.id;
    if tg_op = 'INSERT' then msg := 'Novo pedido: ' || new.service;
    elsif new.stage is distinct from old.stage then msg := 'Pedido ' || new.service || ' foi para ' || new.stage;
    elsif new.art_path is distinct from old.art_path then msg := 'Arte anexada: ' || new.service; admins := true;
    elsif new.art_ok and not old.art_ok then msg := 'Arte aprovada: ' || new.service;
    end if;
  elsif tg_table_name = 'time_entries' then
    if new.user_id = auth.uid() then
      select new.kind || ' registrada por ' || full_name into msg from public.profiles where id = new.user_id;
      link := '/jornada'; admins := true;
    end if;
  elsif (new.title, new.due, new.priority) is distinct from (old.title, old.due, old.priority) then
    msg := 'Tarefa alterada: ' || new.title; link := '/tarefas'; target := new.assignee;
  end if;
  if msg is not null then
    insert into public.notifications (user_id, title, url)
    select id, msg, link from public.profiles
    where active and id is distinct from auth.uid()
      and (target is null or id = target) and (not admins or role = 'admin');
  end if;
  return new;
end $$;
drop trigger if exists aviso_extra on public.orders;
create trigger aviso_extra after insert or update on public.orders for each row execute function public.notify_extra();
drop trigger if exists aviso_extra on public.time_entries;
create trigger aviso_extra after insert on public.time_entries for each row execute function public.notify_extra();
drop trigger if exists aviso_extra on public.tasks;
create trigger aviso_extra after update on public.tasks for each row execute function public.notify_extra();
