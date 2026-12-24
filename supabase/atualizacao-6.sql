-- Segurança: rode no SQL Editor do Supabase (pode rodar mais de uma vez).
revoke all on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;
revoke insert, update, delete on public.profiles from authenticated;
-- Ponto: o funcionário não escolhe a data nem a hora.
revoke insert, update, delete on public.time_entries from authenticated;
grant insert (user_id, kind) on public.time_entries to authenticated;
-- Conta desativada não lê mais o próprio ponto.
drop policy if exists ler on public.time_entries;
create policy ler on public.time_entries for select to authenticated
using (public.is_admin() or (public.is_active() and user_id = auth.uid()));

-- Ponto: a ordem Entrada > Intervalo > Retorno > Saída vale também para chamadas diretas à API.
-- Lançamentos do admin pelo app (service_role, sem auth.uid) continuam livres.
create or replace function public.check_time_order() returns trigger
language plpgsql security definer set search_path = public as $$
declare last_kind text;
begin
  if auth.uid() is null or new.user_id is distinct from auth.uid() then return new; end if;
  perform pg_advisory_xact_lock(hashtext(new.user_id::text)); -- impede clique duplo
  select kind into last_kind from time_entries
   where user_id = new.user_id
     and at >= date_trunc('day', now() at time zone 'America/Cuiaba') at time zone 'America/Cuiaba'
   order by at desc limit 1;
  if not coalesce(case last_kind
      when 'Entrada' then new.kind in ('Intervalo', 'Saída')
      when 'Intervalo' then new.kind = 'Retorno'
      when 'Retorno' then new.kind in ('Intervalo', 'Saída')
      else new.kind = 'Entrada' end, false) then
    raise exception 'Registro fora de ordem';
  end if;
  return new;
end $$;
drop trigger if exists ordem on public.time_entries;
create trigger ordem before insert on public.time_entries for each row execute function public.check_time_order();
