import { AppShell } from '@/components/shell'
import { TaskList } from '@/components/task-list'
import { Submit, field } from '@/components/auth-card'
import { createClient, requireProfile } from '@/lib/supabase/server'
import { listTasks, today } from '@/lib/tasks'
import { createTask } from './actions'

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; erro?: string }> }) {
  const me = await requireProfile(), { q = '', erro } = await searchParams
  const admin = me.role === 'admin', { tasks, failed } = await listTasks()
  const { data: people } = admin ? await (await createClient()).from('profiles').select('id, full_name').eq('active', true).order('full_name') : { data: null }
  return <AppShell admin={admin}>
    <h1 className="text-2xl font-semibold">Tarefas</h1>
    {(erro || failed) && <p role="alert" className="text-destructive">A operação falhou. Tente novamente.</p>}
    <form id="nova" action={createTask} className="grid gap-3 rounded-xl border bg-card p-5 sm:grid-cols-2">
      <input name="title" required maxLength={200} placeholder="Nova tarefa" aria-label="Título" className={field + ' sm:col-span-2'} />
      <input name="due" type="date" required aria-label="Prazo" className={field} />
      <select name="priority" aria-label="Prioridade" defaultValue="media" className={field}><option value="alta">Alta</option><option value="media">Média</option><option value="baixa">Baixa</option></select>
      {admin && <select name="assignee" aria-label="Responsável" defaultValue={me.id} className={field}>{people?.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>}
      <Submit>Adicionar</Submit></form>
    <form><input name="q" defaultValue={q} placeholder="Pesquisar e apertar Enter" aria-label="Pesquisar" className={field} /></form>
    <TaskList edit={admin} title="Lista" now={today()} tasks={tasks.filter(t => t.title.toLowerCase().includes(q.toLowerCase()))} empty="Nenhuma tarefa encontrada." />
  </AppShell>
}
