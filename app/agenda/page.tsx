import { Editor } from '@/components/editor'
import Link from 'next/link'
import { Submit, field } from '@/components/auth-card'
import { today } from '@/lib/tasks'
import { addEvent } from '../modules'
import { AppShell } from '@/components/shell'
import { createClient, requireProfile } from '@/lib/supabase/server'
export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string; d?: string; erro?: string }> }) {
  const me = await requireProfile(), { v = 'mes', d = today(), erro } = await searchParams
  const base = new Date((/^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) ? d : today()) + 'T12:00:00Z'), start = new Date(base)
  if (v === 'mes') start.setUTCDate(1)
  if (v !== 'dia') start.setUTCDate(start.getUTCDate() - start.getUTCDay())
  const days = Array.from({ length: v === 'dia' ? 1 : v === 'semana' ? 7 : 42 }, (_, i) => new Date(+start + i * 864e5).toISOString().slice(0, 10))
  const step = (n: number) => { const x = new Date(base); if (v === 'mes') x.setUTCMonth(x.getUTCMonth() + n, 1); else x.setUTCDate(x.getUTCDate() + n * (v === 'dia' ? 1 : 7)); return `?v=${v}&d=${x.toISOString().slice(0, 10)}` }
  const { data, error } = await (await createClient()).from('events').select('*').gte('day', days[0]).lte('day', days.at(-1)!).order('day').order('hour')
  return <AppShell admin={me.role === 'admin'}><h1 className="text-2xl font-semibold">Agenda</h1>
    {(erro || error) && <p role="alert" className="text-destructive">A operação falhou. Confira o modulos.sql.</p>}
    <form action={addEvent} className="grid gap-3 sm:grid-cols-2"><input name="title" required placeholder="Compromisso" aria-label="Compromisso" className={field} /><input name="day" type="date" required aria-label="Data" className={field} /><input name="hour" type="time" required aria-label="Hora" className={field} />{me.role === 'admin' && <select name="para" aria-label="Para quem" className={field}><option value="eu">Somente para mim</option><option value="equipe">Toda a equipe</option></select>}<Submit>Agendar</Submit></form>
    <nav className="flex flex-wrap gap-4 text-sm text-primary"><Link href={step(-1)}>← Anterior</Link><Link href="?v=dia">Dia</Link><Link href="?v=semana">Semana</Link><Link href="?v=mes">Mês</Link><Link href={step(1)}>Próximo →</Link><b className="text-foreground">{base.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</b></nav>
    <div className={`grid gap-1 ${v === 'dia' ? '' : 'sm:grid-cols-7'}`}>{days.map(day => <div key={day} className={`min-h-20 rounded-lg border bg-card p-2 text-xs ${day === today() ? 'ring-2 ring-ring' : ''}`}><b>{day.slice(8)}/{day.slice(5, 7)}</b>{data?.filter(e => e.day === day).map(e => <div key={e.id} className="mt-1 break-words rounded bg-secondary p-1">{e.hour.slice(0, 5)} {e.title} · {e.team ? 'Equipe' : 'Eu'}{e.owner === me.id && <Editor table="events" id={e.id} path="/agenda" values={{ title: e.title, day: e.day, hour: e.hour.slice(0, 5) }} />}</div>)}</div>)}</div></AppShell>
}
