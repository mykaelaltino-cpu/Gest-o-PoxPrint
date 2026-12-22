import { createClient, requireProfile } from '@/lib/supabase/server'
import { today } from './tasks'
const local = (v: string) => new Date(v).toLocaleString('sv-SE', { timeZone: 'America/Cuiaba' })
const br = (v: string) => v.slice(0, 10).split('-').reverse().join('/')
export async function report(id?: string, month?: string) {
  const me = await requireProfile(), db = await createClient()
  const user = me.role === 'admin' && id ? id : me.id
  const mes = /^\d{4}-(0[1-9]|1[0-2])$/.test(month ?? '') ? month! : today().slice(0, 7)
  const [y, m] = mes.split('-').map(Number)
  const next = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7)
  const [person, people, time, tasks] = await Promise.all([
    db.from('profiles').select('full_name').eq('id', user).single(),
    db.from('profiles').select('id, full_name').order('full_name'),
    db.from('time_entries').select('kind, at').eq('user_id', user).gte('at', `${mes}-01T00:00:00-04:00`).lt('at', `${next}-01T00:00:00-04:00`).order('at'),
    db.from('tasks').select('title, due, done_at').eq('assignee', user).order('due'),
  ])
  const jornada = (time.data ?? []).map(r => [br(local(r.at)), local(r.at).slice(11, 16), r.kind as string])
  const lista = (tasks.data ?? []).filter(t => t.due.startsWith(mes) || (t.done_at && local(t.done_at).startsWith(mes))).map(t => {
    const done = t.done_at ? local(t.done_at).slice(0, 10) : ''
    return [t.title as string, br(t.due), done ? br(done) : '-', done ? (done > t.due ? 'Concluída com atraso' : 'Concluída') : t.due < today() ? 'Atrasada' : 'Pendente']
  })
  return { me, user, mes, nome: person.data?.full_name ?? '', people: people.data ?? [], jornada, lista, failed: !!(time.error || tasks.error) }
}
