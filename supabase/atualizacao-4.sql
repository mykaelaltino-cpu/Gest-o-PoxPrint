do $$ declare t text; begin
  foreach t in array array['notifications','tasks','events','projects','goals','time_entries','orders','clients','order_money'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
create or replace function public.notify_done() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.done_at is null and new.done_at is not null then
    insert into public.notifications (user_id, title, url)
    select id, 'Tarefa concluída: ' || new.title, '/tarefas' from public.profiles where active and role = 'admin' and id is distinct from auth.uid();
  end if;
  return new;
end $$;
drop trigger if exists concluida on public.tasks;
create trigger concluida after update on public.tasks for each row execute function public.notify_done();
