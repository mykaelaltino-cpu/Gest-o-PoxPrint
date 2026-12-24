import webpush from 'web-push'
import { isPushUrl } from '@/lib/push-url'
import { adminClient } from '@/lib/supabase/server'
/** Envia os avisos pendentes. Falha no push não desfaz o cadastro. */
export async function flush() {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, key = process.env.VAPID_PRIVATE_KEY
  if (!pub || !key) return
  try {
    webpush.setVapidDetails(process.env.NEXT_PUBLIC_SITE_URL!.replace('http:', 'https:'), pub, key)
    const db = adminClient()
    const { data } = await db.from('notifications').update({ sent: true }).eq('sent', false).select()
    if (!data?.length) return
    const { data: subs } = await db.from('push_subscriptions').select('*').in('user_id', data.map(n => n.user_id))
    await Promise.all(data.flatMap(n => (subs ?? []).filter(s => s.user_id === n.user_id && isPushUrl(s.sub?.endpoint)).map(s =>
      webpush.sendNotification(s.sub, JSON.stringify(n), { urgency: 'high', TTL: 86400 }).catch(async e => { if ([404, 410].includes(e.statusCode)) await db.from('push_subscriptions').delete().eq('endpoint', s.endpoint) }))))
  } catch (e) { console.error('push', e) }
}
