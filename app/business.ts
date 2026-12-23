'use server'
import { after } from 'next/server'
import { flush } from '@/lib/push'
import { createECDH } from 'node:crypto'
import webpush from 'web-push'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { adminClient, createClient, requireProfile } from '@/lib/supabase/server'

const s = (f: FormData, k: string) => String(f.get(k) ?? '').trim()
const num = (f: FormData, k: string) => Number(s(f, k).replace(',', '.')) || 0
function done(path: string, error: unknown) { if (error) redirect(path + '?erro=1'); after(flush); revalidatePath('/', 'layout') }

export async function subscribe(sub: { endpoint: string }) {
  const me = await requireProfile()
  if (!sub.endpoint.startsWith('https://')) return false
  return !(await adminClient().from('push_subscriptions').upsert({ endpoint: sub.endpoint, user_id: me.id, sub })).error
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
  const db = await createClient()
  const { data, error } = await db.from('orders').insert({ client_id: s(f, 'client'), service: s(f, 'service'), due: s(f, 'due') }).select('id').single()
  if (data) done('/pedidos', (await db.from('order_money').insert({ order_id: data.id, total: num(f, 'total'), paid: num(f, 'paid') })).error)
  else done('/pedidos', error)
}
export async function setStage(f: FormData) {
  await requireProfile()
  done('/pedidos/' + s(f, 'id'), (await (await createClient()).from('orders').update({ stage: s(f, 'stage') }).eq('id', s(f, 'id'))).error)
}
export async function setMoney(f: FormData) {
  await requireProfile(true)
  done('/pedidos/' + s(f, 'id'), (await (await createClient()).from('order_money').upsert({ order_id: s(f, 'id'), total: num(f, 'total'), paid: num(f, 'paid') })).error)
}
export async function uploadUrl(order: string, name: string) {
  await requireProfile()
  if (!/^[0-9a-f-]{36}$/.test(order)) return null
  const path = `${order}/${Date.now()}-${name.replace(/[^\w.]/g, '_').slice(-60)}`
  const { data } = await adminClient().storage.from('artes').createSignedUploadUrl(path)
  return data ? { url: data.signedUrl, path } : null
}
export async function saveArt(order: string, path: string) {
  await requireProfile()
  if (!path.startsWith(order + '/')) return false
  const { error } = await adminClient().from('orders').update({ art_path: path, art_ok: false }).eq('id', order)
  after(flush)
  revalidatePath('/pedidos/' + order)
  return !error
}
export async function approve(f: FormData) {
  await requireProfile(true)
  done('/pedidos/' + s(f, 'id'), (await adminClient().from('orders').update({ art_ok: true }).eq('id', s(f, 'id')).not('art_path', 'is', null)).error)
}

export async function testPush() {
  const me = await requireProfile()
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim(), key = process.env.VAPID_PRIVATE_KEY?.trim()
  if (!pub || !key) return 'Faltam as chaves VAPID nesta publicação.'
  const ec = createECDH('prime256v1')
  try { ec.setPrivateKey(Buffer.from(key, 'base64url')) } catch { return 'A chave privada é inválida.' }
  if (ec.getPublicKey('base64url') !== pub) return `As chaves NÃO formam um par. A pública em uso começa com ${pub.slice(0, 8)}; a que combina com a privada começa com ${ec.getPublicKey('base64url').slice(0, 8)}.`
  const db = adminClient()
  const { data: subs, error } = await db.from('push_subscriptions').select('*').eq('user_id', me.id)
  if (error) return 'Erro no banco: ' + error.message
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
