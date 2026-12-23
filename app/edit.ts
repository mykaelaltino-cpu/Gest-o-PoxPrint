'use server'
import { after } from 'next/server'
import { flush } from '@/lib/push'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { adminClient, createClient, requireProfile } from '@/lib/supabase/server'

const allowed: Record<string, string[]> = { tasks: ['title', 'due', 'priority'], events: ['title', 'day', 'hour'], projects: ['title', 'due', 'progress'], goals: ['title', 'due', 'progress'], time_entries: ['kind', 'at'] }
export async function change(f: FormData) {
  const table = String(f.get('table')), path = String(f.get('path'))
  if (!allowed[table] || !/^\/[a-z-]+$/.test(path)) redirect('/dashboard')
  const service = table === 'tasks' || table === 'time_entries'
  await requireProfile(service)
  const q = (service ? adminClient() : await createClient()).from(table)
  const values = Object.fromEntries(allowed[table].filter(k => f.has(k)).map(k => [k, k === 'at' ? `${f.get(k)}:00-04:00` : String(f.get(k))]))
  const { data, error } = await (f.get('op') === 'delete' ? q.delete() : q.update(values)).eq('id', String(f.get('id'))).select('id')
  if (error || !data?.length) redirect(path + '?erro=1')
  after(flush)
  revalidatePath('/', 'layout')
}
export async function addTime(f: FormData) {
  await requireProfile(true)
  const { error } = await adminClient().from('time_entries').insert({ user_id: String(f.get('user')), kind: String(f.get('kind')), at: `${f.get('at')}:00-04:00` })
  if (error) redirect('/jornada?erro=1')
  revalidatePath('/jornada')
}
