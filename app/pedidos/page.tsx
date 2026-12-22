import Link from 'next/link'
import { addOrder } from '../business'
import { AppShell } from '@/components/shell'
import { Submit, field } from '@/components/auth-card'
import { createClient, requireProfile } from '@/lib/supabase/server'
export default async function Page({ searchParams }: { searchParams: Promise<{ cliente?: string; erro?: string }> }) {
  const me = await requireProfile(), admin = me.role === 'admin', { cliente, erro } = await searchParams, db = await createClient()
  let query = db.from('orders').select('*, clients(name)').order('due')
  if (cliente) query = query.eq('client_id', cliente)
  const [{ data, error }, { data: clients }] = await Promise.all([query, db.from('clients').select('id, name').order('name')])
  return <AppShell admin={admin}><h1 className="text-2xl font-semibold">Pedidos</h1>
    {(error || erro) && <p role="alert" className="text-destructive">A operação falhou.</p>}
    {admin && <form action={addOrder} className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2"><select name="client" required aria-label="Cliente" className={field}><option value="">Cliente (cadastre em Clientes)</option>{clients?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select><input name="service" required placeholder="Serviço" className={field} /><input name="due" type="date" required aria-label="Prazo" className={field} /><input name="total" inputMode="decimal" placeholder="Valor (R$)" className={field} /><input name="paid" inputMode="decimal" placeholder="Sinal pago (R$)" className={field} /><Submit>Criar pedido</Submit></form>}
    {!data?.length && <p className="text-sm text-muted-foreground">Nenhum pedido.</p>}
    {data?.map(o => <Link key={o.id} href={`/pedidos/${o.id}`} className="rounded-xl border bg-card p-4 text-sm"><b>{o.clients?.name}</b> · {o.service}<br />{o.stage} · prazo {o.due.split('-').reverse().join('/')}</Link>)}</AppShell>
}
