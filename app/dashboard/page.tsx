import Link from 'next/link'
import { AppShell } from '@/components/shell'
import { TaskList } from '@/components/task-list'
import { createClient, requireProfile } from '@/lib/supabase/server'
import { listTasks, today } from '@/lib/tasks'

export default async function Page() {
  const me = await requireProfile(), now = today()
  const { tasks, failed } = await listTasks()
  const open = tasks.filter(t => !t.done_at), late = open.filter(t => t.due < now)
  const admin = me.role === 'admin'
  const { count } = admin ? await (await createClient()).from('profiles').select('*', { count: 'exact', head: true }).eq('active', true) : { count: null }
  return <AppShell admin={admin}>
    <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-semibold">Olá, {me.full_name.split(' ')[0]}</h1>
      <p className="text-sm text-muted-foreground">{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeZone: 'America/Cuiaba' }).format(new Date())}</p></div>
      <Link href="/tarefas#nova" className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">Nova tarefa</Link></header>
    {failed && <p role="alert" className="text-destructive">Não foi possível carregar as tarefas. Confira se o tarefas.sql foi executado.</p>}
    {!failed && <><div className="grid grid-cols-3 gap-3">{([['Pendentes', open.length], ['Concluídas', tasks.length - open.length], ['Atrasadas', late.length]] as const).map(([l, n]) => <div key={l} className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground">{l}</p><p className={`text-2xl font-semibold ${l === 'Atrasadas' && n ? 'text-destructive' : ''}`}>{n}</p></div>)}</div>
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <TaskList title="Prioritárias e atrasadas" now={now} tasks={open.filter(t => t.priority === 'alta' || t.due < now)} empty="Nada urgente no momento." />
      <TaskList title="Para hoje" now={now} tasks={open.filter(t => t.due === now)} empty="Nenhuma tarefa com prazo hoje." />
      <TaskList title="Próximas entregas" now={now} tasks={open.filter(t => t.due > now).slice(0, 5)} empty="Cadastre uma tarefa com prazo para vê-la aqui." /></div></>}
    <div className="grid items-start gap-4 lg:grid-cols-2"><section className="rounded-xl border bg-card p-5 text-sm"><h2 className="mb-2 font-semibold">Notificações</h2>{late.length > 0 && <p className="text-destructive">{late.length} tarefa(s) atrasada(s)</p>}{open.some(t => t.due === now) ? <p className="text-amber-700">{open.filter(t => t.due === now).length} tarefa(s) vencem hoje</p> : !late.length && <p>Sem alertas.</p>}</section>
      <TaskList title="Concluídas recentemente" now={now} tasks={tasks.filter(t => t.done_at).sort((a, b) => b.done_at!.localeCompare(a.done_at!)).slice(0, 5)} empty="Nenhuma tarefa concluída ainda." /></div>
    {admin && <Link href="/equipe" className="rounded-xl border bg-card p-5 text-sm">Equipe: {count ?? 0} conta(s) ativa(s) →</Link>}
  </AppShell>
}
