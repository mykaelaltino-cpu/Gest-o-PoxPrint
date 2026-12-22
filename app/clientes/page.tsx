import Link from 'next/link'
import { addClient } from '../business'
import { AppShell } from '@/components/shell'
import { Submit, field } from '@/components/auth-card'
import { createClient, requireProfile } from '@/lib/supabase/server'
export default async function Page() {
  const me = await requireProfile(), admin = me.role === 'admin'
  const { data, error } = await (await createClient()).from('clients').select('*').order('name')
  return <AppShell admin={admin}><h1 className="text-2xl font-semibold">Clientes</h1>
    {error && <p role="alert" className="text-destructive">Falha ao carregar.</p>}
    {admin && <form action={addClient} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><input name="name" required placeholder="Nome" className={field} /><input name="phone" placeholder="Telefone" className={field} /><Submit>Adicionar</Submit></form>}
    <ul className="divide-y rounded-xl border bg-card">{data?.map(c => <li key={c.id} className="p-3 text-sm"><Link href={`/pedidos?cliente=${c.id}`} className="font-medium text-primary">{c.name}</Link> · {c.phone}</li>)}{!data?.length && <li className="p-3 text-sm">Nenhum cliente.</li>}</ul></AppShell>
}
