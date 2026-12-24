1. Rode supabase/schema.sql no SQL Editor.
1b. Rode supabase/tarefas.sql e depois supabase/modulos.sql e supabase/agenda-equipe.sql e supabase/atualizacao-2.sql, atualizacao-3.sql , atualizacao-4.sql, atualizacao-5.sql e atualizacao-6.sql.
2. Authentication: desative "Allow new users to sign up".
3. Crie seu usuário em Users e rode supabase/primeiro-admin.sql.
4. URL Configuration: Site URL e Redirect URL `<site>/auth/confirm`.
5. Email Templates:
   - Invite: <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite">Aceitar convite</a>
   - Reset Password: igual, com type=recovery
6. Configure SMTP próprio (o padrão do Supabase só envia para membros do projeto).
7. Copie .env.example para .env.local e preencha.
