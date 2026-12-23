import { Pending } from './pending'
import { toggleTask } from '@/app/tarefas/actions'
import { Editor } from './editor'
import type { Task } from '@/lib/tasks'
export function TaskList({ title, tasks, empty, now, edit }: { title: string; tasks: Task[]; empty: string; now: string; edit?: boolean }) {
  return <section className="rounded-xl border bg-card p-5"><h2 className="mb-2 font-semibold">{title}</h2>
    {!tasks.length ? <p className="py-3 text-sm text-muted-foreground">{empty}</p> : <ul className="divide-y">{tasks.map(t => <li key={t.id} className="flex items-center gap-3 py-3 text-sm">
      <form action={toggleTask}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="done" value={t.done_at ? '1' : ''} />
        <Pending label={t.done_at ? 'Reabrir tarefa' : 'Concluir tarefa'} className="size-6 rounded-full border text-primary">{t.done_at ? '✓' : ''}</Pending></form>
      <div className="min-w-0 flex-1"><p className={t.done_at ? 'line-through text-muted-foreground' : 'font-medium'}>{t.title}</p>
        <p className={!t.done_at && t.due < now ? 'text-destructive' : 'text-muted-foreground'}>{t.profiles?.full_name} · {t.due.split('-').reverse().join('/')} · {t.priority === 'media' ? 'média' : t.priority}</p></div>{edit && <Editor table="tasks" id={t.id} path="/tarefas" values={{ title: t.title, due: t.due, priority: t.priority }} />}</li>)}</ul>}
  </section>
}
