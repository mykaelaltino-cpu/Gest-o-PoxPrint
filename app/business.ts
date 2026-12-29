'use server'
import { after } from 'next/server'
import { flush } from '@/lib/push'
import { createECDH } from 'node:crypto'
import webpush from 'web-push'
import { money } from '@/lib/money'
import { isPushUrl } from '@/lib/push-url'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { adminClient, createClient, requireProfile } from '@/lib/supabase/server'

const s = (f: FormData, k: string) => String(f.get(k) ?? '').trim()
const EARLY = ['Orçamento', 'Arte', 'Aprovação']
function done(path: string, error: unknown) { if (error) redirect(path + '?erro=1'); after(flush); revalidatePath('/', 'layout') }

export async function subscribe(sub: { endpoint: string; keys?: { p256dh?: string; auth?: string } }) {
  const me = await requireProfile()
  const { endpoint, keys } = sub ?? {}
  if (!isPushUrl(endpoint) || typeof keys?.p256dh !== 'string' || typeof keys.auth !== 'string') return false
  return !(await adminClient().from('push_subscriptions').upsert({ endpoint, user_id: me.id, sub: { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } } })).error
}
export async function readAll() {
  const me = await requireProfile()
  done('/avisos', (await (await createClient()).from('notifications').update({ read: true }).eq('user_id', me.id)).error)
}
export async function addClient(f: FormData) {
  await requireProfile(true)
  done('/clientes', (await (await createClient()).from('clients').insert({ name: s(f, 'name'), phone: s(f, 'phone') })).error)
}
export async function addOrder(f: FormData) {
  await requireProfile(true)
  const total = money(s(f, 'total')), paid = money(s(f, 'paid'))
  if (total === null || paid === null) redirect('/pedidos?erro=1')
  const db = await createClient()
  const { data, error } = await db.from('orders').insert({ client_id: s(f, 'client'), service: s(f, 'service'), due: s(f, 'due') }).select('id').single()
  if (!data) return done('/pedidos', error)
  const saved = await db.from('order_money').insert({ order_id: data.id, total, paid })
  // Sem os valores o pedido não fica pela metade.
  if (saved.error) await adminClient().from('orders').delete().eq('id', data.id)
  done('/pedidos', saved.error)
}
export async function setStage(f: FormData) {
  await requireProfile()
  const { error } = await (await createClient()).from('orders').update({ stage: s(f, 'stage') }).eq('id', s(f, 'id'))
  if (error?.message === 'arte nao aprovada') redirect('/pedidos/' + s(f, 'id') + '?erro=arte')
  done('/pedidos/' + s(f, 'id'), error)
}
export async function setMoney(f: FormData) {
  await requireProfile(true)
  const total = money(s(f, 'total')), paid = money(s(f, 'paid'))
  if (total === null || paid === null) redirect('/pedidos/' + s(f, 'id') + '?erro=1')
  done('/pedidos/' + s(f, 'id'), (await (await createClient()).from('order_money').upsert({ order_id: s(f, 'id'), total, paid })).error)
}
export async function uploadUrl(order: string, name: string) {
  await requireProfile()
  if (!/^[0-9a-f-]{36}$/.test(order)) return null
  const admin = adminClient()
  const { data: open } = await admin.from('orders').select('id').eq('id', order).in('stage', EARLY).maybeSingle()
  if (!open) return null
  const path = `${order}/${Date.now()}-${name.replace(/[^\w.]/g, '_').slice(-60)}`
  const { data } = await admin.storage.from('artes').createSignedUploadUrl(path)
  return data ? { url: data.signedUrl, path } : null
}
export async function saveArt(order: string, path: string) {
  await requireProfile()
  if (!/^[0-9a-f-]{36}$/.test(order) || !path.startsWith(order + '/') || !/^[\w.-]+$/.test(path.slice(37))) return false
  const admin = adminClient()
  // Só registra arquivo que realmente chegou ao bucket.
  if (!(await admin.storage.from('artes').exists(path)).data) return false
  const { data, error } = await admin.from('orders').update({ art_path: path, art_ok: false }).eq('id', order).in('stage', EARLY).select('id')
  after(flush)
  revalidatePath('/pedidos/' + order)
  return !error && !!data?.length
}
export async function approve(f: FormData) {
  await requireProfile(true)
  // Aprova só o arquivo que estava na tela: se a arte mudou nesse meio tempo, falha.
  const { data, error } = await adminClient().from('orders').update({ art_ok: true }).eq('id', s(f, 'id')).eq('art_path', s(f, 'art')).select('id')
  done('/pedidos/' + s(f, 'id'), error ?? !data?.length)
}

export async function testPush() {
  const me = await requireProfile()
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim(), key = process.env.VAPID_PRIVATE_KEY?.trim()
  if (!pub || !key) return 'Faltam as chaves VAPID nesta publicação.'
  const ec = createECDH('prime256v1')
  try { ec.setPrivateKey(Buffer.from(key, 'base64url')) } catch { return 'A chave privada é inválida.' }
  if (ec.getPublicKey('base64url') !== pub) return `As chaves NÃO formam um par. A pública em uso começa com ${pub.slice(0, 8)}; a que combina com a privada começa com ${ec.getPublicKey('base64url').slice(0, 8)}.`
  const db = adminClient()
  const { data, error } = await db.from('push_subscriptions').select('*').eq('user_id', me.id)
  if (error) return 'Erro no banco: ' + error.message
  const subs = data?.filter(x => isPushUrl(x.sub?.endpoint))
  if (!subs?.length) return 'Nenhum aparelho ativado para esta conta.'
  try { webpush.setVapidDetails(process.env.NEXT_PUBLIC_SITE_URL!.trim().replace('http:', 'https:'), pub, key) }
  catch (e) { return 'Chave ou endereço inválido: ' + (e as Error).message }
  const results = await Promise.all(subs.map(s => {
    const host = new URL(s.endpoint).hostname
    return webpush.sendNotification(s.sub, JSON.stringify({ id: Date.now(), title: 'Teste de notificação', url: '/avisos' }), { urgency: 'high', TTL: 600 })
      .then(r => `${host}: aceito (${r.statusCode})`)
      .catch(e => `${host}: erro ${e.statusCode ?? ''} ${String(e.body ?? e.message).slice(0, 120)}`)
  }))
  return results.join(' | ')
}

// Editar e excluir: somente admin (requireProfile(true) exige o código do autenticador).
export async function updateClient(f: FormData) {
  await requireProfile(true)
  const { data, error } = await (await createClient()).from('clients').update({ name: s(f, 'name'), phone: s(f, 'phone') }).eq('id', s(f, 'id')).select('id')
  done('/clientes', !s(f, 'name') || error || !data?.length)
}
export async function deleteClient(f: FormData) {
  await requireProfile(true)
  const { data, error } = await (await createClient()).from('clients').delete().eq('id', s(f, 'id')).select('id')
  // 23503: o cliente ainda tem pedidos.
  if (error?.code === '23503') redirect('/clientes?erro=pedidos')
  done('/clientes', error || !data?.length)
}
export async function updateOrder(f: FormData) {
  await requireProfile(true)
  const id = s(f, 'id'), service = s(f, 'service')
  if (!service) redirect('/pedidos/' + id + '?erro=1')
  const { data, error } = await adminClient().from('orders').update({ client_id: s(f, 'client'), service, due: s(f, 'due') }).eq('id', id).select('id')
  done('/pedidos/' + id, error || !data?.length)
}
export async function deleteOrder(f: FormData) {
  await requireProfile(true)
  const id = s(f, 'id'), admin = adminClient()
  const { data, error } = await admin.from('orders').delete().eq('id', id).select('id')
  if (error || !data?.length) redirect('/pedidos/' + id + '?erro=1')
  // Apaga também as artes (todas as versões) e os avisos que apontavam para o pedido.
  const files = (await admin.storage.from('artes').list(id)).data
  if (files?.length) await admin.storage.from('artes').remove(files.map(x => `${id}/${x.name}`))
  await admin.from('notifications').delete().eq('url', '/pedidos/' + id)
  done('/pedidos', null)
  redirect('/pedidos')
}
