'use server'
import { allowedKinds } from '@/lib/jornada'
import { after } from 'next/server'
import { flush } from '@/lib/push'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { adminClient, createClient, requireProfile } from '@/lib/supabase/server'

const s = (f: FormData, k: string) => String(f.get(k) ?? '').trim()
function done(path: string, error: unknown) { if (error) redirect(path + '?erro=1'); after(flush); revalidatePath('/', 'layout'); redirect(path) }

export async function addGoalOrProject(f: FormData) {
  const me = await requireProfile()
  const table = s(f, 'table') === 'goals' ? 'goals' : 'projects'
  const { error } = await (await createClient()).from(table).insert({ title: s(f, 'title'), due: s(f, 'due'), ...(table === 'goals' ? { assignee: s(f, 'para') || null } : { owner: me.id, team: me.role === 'admin' && s(f, 'para') === 'equipe' }) })
  if (!error) after(flush)
  done(table === 'goals' ? '/metas' : '/projetos', error)
}
export async function setProgress(f: FormData) {
  await requireProfile(true)
  const table = s(f, 'table') === 'goals' ? 'goals' : 'projects'
  const { error } = await (await createClient()).from(table).update({ progress: Number(s(f, 'progress')) }).eq('id', s(f, 'id'))
  done(table === 'goals' ? '/metas' : '/projetos', error)
}
export async function addEvent(f: FormData) {
  const me = await requireProfile()
  const { error } = await (await createClient()).from('events').insert({ title: s(f, 'title'), day: s(f, 'day'), hour: s(f, 'hour'), owner: me.id, team: me.role === 'admin' && s(f, 'para') === 'equipe' })
  if (!error) after(flush)
  done('/agenda', error)
}
export async function clock(f: FormData) {
  const me = await requireProfile(), db = await createClient()
  const state = await allowedKinds(db, me.id)
  if (state.error) redirect('/jornada?erro=' + encodeURIComponent(state.error.message))
  if (!state.kinds.includes(s(f, 'kind'))) redirect('/jornada?erro=' + encodeURIComponent('Agora o próximo registro é: ' + state.kinds.join(' ou ')))
  const { error } = await db.from('time_entries').insert({ user_id: me.id, kind: s(f, 'kind') })
  if (error) redirect('/jornada?erro=' + encodeURIComponent(error.message))
  done('/jornada', null)
}
export async function saveProfile(f: FormData) {
  const me = await requireProfile()
  if (!s(f, 'nome')) redirect('/configuracoes?erro=1')
  const { error } = await adminClient().from('profiles').update({ full_name: s(f, 'nome'), phone: s(f, 'telefone') }).eq('id', me.id)
  done('/configuracoes', error)
}
