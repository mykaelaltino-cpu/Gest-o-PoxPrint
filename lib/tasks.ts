import { createClient } from '@/lib/supabase/server'
import { allRows } from './all-rows'
export type Task = { id: string; title: string; assignee: string; priority: 'alta' | 'media' | 'baixa'; due: string; done_at: string | null; profiles: { full_name: string } | null }
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Cuiaba' }).format(new Date())
export async function listTasks() {
  const db = await createClient()
  const { data, error } = await allRows<Task>((from, to) => db.from('tasks').select('*, profiles(full_name)').order('due').order('id').range(from, to))
  return { tasks: data, failed: !!error }
}
