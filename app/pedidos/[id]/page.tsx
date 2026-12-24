import { notFound } from 'next/navigation'
import { ArtUpload } from '@/components/art-upload'
import { approve, setMoney, setStage } from '../../business'
import { adminClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/shell'
import { Submit, field } from '@/components/auth-card'
import { createClient, requireProfile } from '@/lib/supabase/server'
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string }> }) {
  const me = await requireProfile(), admin = me.role === 'admin', { id } = await params, db = await createClient()
  const { data: o } = await db.from('orders').select('*, clients(name, phone)').eq('id', id).single()
  if (!o) notFound()
  const { data: money } = admin ? await db.from('order_money').select('*').eq('order_id', id).maybeSingle() : { data: null }
  const art = o.art_path ? (await adminClient().storage.from('artes').createSignedUrl(o.art_path, 3600, { download: true })).data?.signedUrl : null
  const { erro } = await searchParams
  const hidden = <input type="hidden" name="id" value={id} />
  return <AppShell admin={admin}><h1 className="text-2xl font-semibold">{o.service}</h1><p className="text-sm">{o.clients?.name} · {o.clients?.phone} · prazo {o.due.split('-').reverse().join('/')}</p>
    {erro && <p role="alert" className="text-destructive">{erro === 'arte' ? 'A arte precisa estar aprovada para ir para a produção.' : 'Não foi salvo. Confira os valores (ex.: 1.500,00) e tente de novo.'}</p>}
    <form action={setStage} className="flex gap-2">{hidden}<select key={o.stage} name="stage" defaultValue={o.stage} aria-label="Etapa" className={field}>{['Orçamento', 'Arte', 'Aprovação', 'Impressão', 'Acabamento', 'Entrega'].map(x => <option key={x}>{x}</option>)}</select><Submit>Mudar etapa</Submit></form>
    <section className="grid gap-3 rounded-xl border bg-card p-4 text-sm"><p>{art ? <a href={art} className="text-primary">Baixar arte</a> : 'Sem arte.'} {o.art_ok && '· Aprovada pelo cliente ✓'}</p>{['Orçamento', 'Arte', 'Aprovação'].includes(o.stage) ? <ArtUpload order={id} /> : <p>Para trocar a arte, volte o pedido para a etapa Arte.</p>}
      {admin && art && !o.art_ok && <form action={approve}>{hidden}<input type="hidden" name="art" value={o.art_path} /><Submit>Cliente aprovou a arte</Submit></form>}</section>
    {admin && <form action={setMoney} className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-3">{hidden}<label className="text-sm">Valor<input name="total" inputMode="decimal" defaultValue={money?.total ?? 0} className={field} /></label><label className="text-sm">Pago<input name="paid" inputMode="decimal" defaultValue={money?.paid ?? 0} className={field} /></label><Submit>Salvar valores</Submit></form>}</AppShell>
}
