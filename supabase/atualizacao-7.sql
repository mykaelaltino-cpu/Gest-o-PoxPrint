-- Verificação em duas etapas do admin, também no banco.
-- RODE SOMENTE DEPOIS de publicar o app novo e entrar uma vez com o código.
-- Admin que entrou só com a senha (aal1) não lê nem altera nada além do próprio perfil.
create or replace function public.is_admin() returns boolean language sql security definer set search_path = '' as
$$ select coalesce(auth.jwt()->>'aal', '') = 'aal2' and exists(select 1 from public.profiles where id = auth.uid() and role = 'admin' and active) $$;
create or replace function public.is_active() returns boolean language sql security definer set search_path = '' as
$$ select exists(select 1 from public.profiles where id = auth.uid() and active and (role <> 'admin' or coalesce(auth.jwt()->>'aal', '') = 'aal2')) $$;
