import { TaskList } from '@/components/task-list'
import { listTasks, today } from '@/lib/tasks'
import { AppShell } from '@/components/shell'
import { createClient, requireProfile } from '@/lib/supabase/server'
export default async function Page() {
  const me = await requireProfile(), now = today()
  const { tasks } = await listTasks()
  const { data } = await (await createClient()).from('events').select('*').eq('day', now).or(`owner.eq.${me.id},team.is.true`).order('hour')
  return <AppShell admin={me.role === 'admin'}><h1 className="text-2xl font-semibold">Meu Dia</h1>
    <section className="rounded-xl border bg-card p-5 text-sm"><h2 className="mb-2 font-semibold">Compromissos</h2>{data?.length ? data.map(e => <p key={e.id}>{e.hour.slice(0, 5)} · {e.title}</p>) : <p>Nenhum compromisso hoje.</p>}</section>
    <TaskList title="Minhas tarefas até hoje" now={now} tasks={tasks.filter(t => t.assignee === me.id && !t.done_at && t.due <= now)} empty="Tudo em dia." /></AppShell>
}
