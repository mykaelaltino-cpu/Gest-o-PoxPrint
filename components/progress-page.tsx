import { AppShell } from './shell'
import { Editor } from './editor'
import { Submit, field } from './auth-card'
import { createClient, requireProfile } from '@/lib/supabase/server'
import { addGoalOrProject } from '@/app/modules'
export async function ProgressPage({ table, title }: { table: 'goals' | 'projects'; title: string }) {
  const me = await requireProfile(), admin = me.role === 'admin'
  const { data, error } = await (await createClient()).from(table).select('*').order('due')
  const goals = table === 'goals'
  const { data: people } = admin ? await (await createClient()).from('profiles').select('id, full_name').eq('active', true) : { data: null }
  return <AppShell admin={admin}><h1 className="text-2xl font-semibold">{title}</h1>
    {error && <p role="alert" className="text-destructive">Falha ao carregar. Rode o modulos.sql no Supabase.</p>}
    {(admin || !goals) && <form action={addGoalOrProject} className="grid gap-3 sm:grid-cols-[1fr_auto_auto]"><input type="hidden" name="table" value={table} />
      <input name="title" required placeholder="Nome" aria-label="Nome" className={field} /><input name="due" type="date" required aria-label="Prazo" className={field} />{admin && <select name="para" aria-label="Para quem" className={field}>{goals ? <><option value="">Toda a equipe</option>{people?.map(x => <option key={x.id} value={x.id}>{x.full_name}</option>)}</> : <><option value="eu">Somente para mim</option><option value="equipe">Para a equipe</option></>}</select>}<Submit>Adicionar</Submit></form>}
    {!error && !data?.length && <p className="text-sm text-muted-foreground">Nada cadastrado ainda.</p>}
    {data?.map(i => <article key={i.id} className="grid gap-2 rounded-xl border bg-card p-4 text-sm"><p className="font-medium">{i.title} · {goals ? people?.find(x => x.id === i.assignee)?.full_name ?? (i.assignee ? 'Minha meta' : 'Equipe') : i.team ? 'Equipe' : 'Somente eu'}</p><p className="text-muted-foreground">Prazo {i.due.split('-').reverse().join('/')} · {i.progress}%</p><progress value={i.progress} max={100} className="w-full accent-primary" />
      {(admin || (!goals && !i.team)) && <Editor table={table} id={i.id} path={goals ? '/metas' : '/projetos'} values={{ title: i.title, due: i.due, progress: i.progress }} />}</article>)}
  </AppShell>
}
