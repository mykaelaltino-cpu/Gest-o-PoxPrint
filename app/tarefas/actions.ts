'use server'
import { after } from 'next/server'
import { flush } from '@/lib/push'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient, requireProfile } from '@/lib/supabase/server'

export async function createTask(f: FormData) {
  const me = await requireProfile()
  const { error } = await (await createClient()).from('tasks').insert({
    title: String(f.get('title')).trim(), due: String(f.get('due')), priority: String(f.get('priority')),
    assignee: me.role === 'admin' ? String(f.get('assignee')) : me.id,
  })
  if (error) redirect('/tarefas?erro=1')
  after(flush)
  revalidatePath('/', 'layout'); redirect('/tarefas')
}
export async function toggleTask(f: FormData) {
  await requireProfile()
  const { error } = await (await createClient()).from('tasks').update({ done_at: f.get('done') ? null : new Date().toISOString() }).eq('id', String(f.get('id')))
  if (error) redirect('/tarefas?erro=1')
  after(flush)
  revalidatePath('/', 'layout')
}
