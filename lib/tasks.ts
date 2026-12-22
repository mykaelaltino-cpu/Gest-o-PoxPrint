import { createClient } from '@/lib/supabase/server'
export type Task = { id: string; title: string; assignee: string; priority: 'alta' | 'media' | 'baixa'; due: string; done_at: string | null; profiles: { full_name: string } | null }
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Cuiaba' }).format(new Date())
export async function listTasks() {
  const { data, error } = await (await createClient()).from('tasks').select('*, profiles(full_name)').order('due')
  return { tasks: (data ?? []) as Task[], failed: !!error }
}
