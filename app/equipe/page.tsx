import { AppShell } from '@/components/shell'
import { adminClient, requireProfile } from '@/lib/supabase/server'
import { createEmployee, resend, toggle } from '../actions'
import { Submit, field } from '@/components/auth-card'
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const me = await requireProfile(true)
  const q = await searchParams, admin = adminClient()
  const [{ data: people }, { data: auth }] = await Promise.all([admin.from('profiles').select('*').order('full_name'), admin.auth.admin.listUsers({ perPage: 1000 })])
  const confirmed = new Set(auth.users.filter(u => u.email_confirmed_at).map(u => u.id))
  return <AppShell admin>
    <h1 className="text-2xl font-semibold">Equipe</h1>
    {q.erro && <p role="alert" className="text-sm text-destructive">{q.erro}</p>}{q.ok && <p role="status" className="text-sm text-primary">{q.ok}</p>}
    <form action={createEmployee} className="grid gap-3 rounded-xl border bg-card p-5 sm:grid-cols-2">
      {[['nome','Nome completo'],['email','E-mail'],['telefone','Telefone'],['cargo','Cargo'],['setor','Setor']].map(([n,l]) => <input key={n} name={n} type={n === 'email' ? 'email' : 'text'} placeholder={l} aria-label={l} required={n === 'nome' || n === 'email'} className={field} />)}
      <select name="funcao" aria-label="Função no sistema" className={field}><option value="employee">Funcionário</option><option value="admin">Administrador</option></select>
      <select name="status" aria-label="Status da conta" className={field}><option value="ativo">Ativo</option><option value="inativo">Inativo</option></select>
      <Submit>Cadastrar e convidar</Submit></form>
    <ul className="divide-y rounded-xl border bg-card">{!people?.length && <li className="p-5 text-sm">Nenhum funcionário cadastrado.</li>}
      {people?.map(p => <li key={p.id} className="flex flex-wrap items-center gap-3 p-4 text-sm">
        <div className="min-w-0 flex-1"><a href={`/equipe/${p.id}`} className="font-medium text-primary">{p.full_name}</a><p className="text-muted-foreground">{p.email} · {p.job_title || 'Sem cargo'} · {p.active ? 'Ativo' : 'Desativado'} · {confirmed.has(p.id) ? 'Convite aceito' : 'Convite pendente'}</p></div>
        {!confirmed.has(p.id) && p.active && <form action={resend}><input type="hidden" name="email" value={p.email} /><button className="text-primary">Reenviar convite</button></form>}
        {p.id !== me.id && <form action={toggle}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="active" value={String(!p.active)} /><button className="text-primary">{p.active ? 'Desativar' : 'Reativar'}</button></form>}
      </li>)}</ul></AppShell>
}
