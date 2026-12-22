import { Submit, field } from '@/components/auth-card'
import { Print } from '@/components/print'
import { AppShell } from '@/components/shell'
import { report } from '@/lib/report'
export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string; mes?: string }> }) {
  const q = await searchParams, r = await report(q.id, q.mes)
  const table = (title: string, head: string[], rows: string[][]) => <section className="overflow-x-auto rounded-xl border bg-card p-4 text-sm"><h2 className="mb-2 font-semibold">{title}</h2>{rows.length ? <table className="w-full text-left"><thead><tr>{head.map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i} className="border-t">{row.map((c, j) => <td key={j} className="p-2">{c}</td>)}</tr>)}</tbody></table> : <p>Sem registros no mês.</p>}</section>
  return <AppShell admin={r.me.role === 'admin'}><h1 className="text-2xl font-semibold">Relatório · {r.nome} · {r.mes.split('-').reverse().join('/')}</h1>
    <form className="no-print grid gap-2 sm:grid-cols-3">{r.me.role === 'admin' && <select name="id" defaultValue={r.user} className={field}>{r.people.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>}<input type="month" name="mes" defaultValue={r.mes} className={field} /><Submit>Ver</Submit></form>
    <div className="no-print flex gap-3"><Print /><a href={`/relatorios/excel?id=${r.user}&mes=${r.mes}`} className="rounded-lg border bg-card px-4 py-2 text-sm">Baixar Excel</a></div>
    {r.failed && <p role="alert" className="text-destructive">Falha ao carregar os dados.</p>}
    {table('Jornada', ['Data', 'Hora', 'Registro'], r.jornada)}{table('Tarefas', ['Tarefa', 'Prazo', 'Feita em', 'Situação'], r.lista)}</AppShell>
}
