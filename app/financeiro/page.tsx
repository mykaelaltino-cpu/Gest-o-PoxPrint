import Link from 'next/link'
import { allRows } from '@/lib/all-rows'
import { AppShell } from '@/components/shell'
import { createClient, requireProfile } from '@/lib/supabase/server'
import { today } from '@/lib/tasks'
export default async function Page() {
  await requireProfile(true)
  const db = await createClient()
  const { data, error } = await allRows<any>((from, to) => db.from('order_money').select('*, orders(service, due, clients(name))').order('order_id').range(from, to))
  const rows = (data ?? []).map(r => ({ ...r, open: Math.max(0, Number(r.total) - Number(r.paid)) }))
  const sum = (v: number[]) => v.reduce((a, b) => a + b, 0)
  const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const late = rows.filter(r => r.open && r.orders.due < today())
  return <AppShell admin><h1 className="text-2xl font-semibold">Financeiro</h1>
    {error ? <p role="alert" className="text-destructive">Falha ao carregar.</p> : <><div className="grid gap-3 sm:grid-cols-3">{([['Recebido', sum(rows.map(r => Number(r.paid)))], ['A receber', sum(rows.map(r => r.open))], ['Em atraso', sum(late.map(r => r.open))]] as const).map(([l, v]) => <div key={l} className="rounded-xl border bg-card p-4"><p className="text-xs">{l}</p><p className="text-2xl font-semibold">{brl(v)}</p></div>)}</div>
    <ul className="divide-y rounded-xl border bg-card">{rows.filter(r => r.open).map(r => <li key={r.order_id} className="p-3 text-sm"><Link href={`/pedidos/${r.order_id}`} className="text-primary">{r.orders.clients.name} · {r.orders.service}</Link> · falta {brl(r.open)}{r.orders.due < today() && <span className="text-destructive"> · atrasado</span>}</li>)}</ul></>}</AppShell>
}
