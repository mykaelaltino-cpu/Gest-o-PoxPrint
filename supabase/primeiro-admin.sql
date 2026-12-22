-- Crie antes o usuário em Authentication > Users. Troque o e-mail só no editor SQL.
insert into public.profiles (id, email, full_name, role)
select id, email, 'Administrador', 'admin' from auth.users
where email = 'SEU_EMAIL' and not exists (select 1 from public.profiles where role = 'admin');
