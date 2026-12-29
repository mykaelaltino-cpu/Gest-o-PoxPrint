import Link from 'next/link'
import { addClient, deleteClient, updateClient } from '../business'
import { Pending } from '@/components/pending'
import { AppShell } from '@/components/shell'
import { Submit, field } from '@/components/auth-card'
import { createClient, requireProfile } from '@/lib/supabase/server'
export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams
  const me = await requireProfile(), admin = me.role === 'admin'
  const { data, error } = await (await createClient()).from('clients').select('*').order('name')
  return <AppShell admin={admin}><h1 className="text-2xl font-semibold">Clientes</h1>
    {error && <p role="alert" className="text-destructive">Falha ao carregar.</p>}
    {erro && <p role="alert" className="text-destructive">{erro === 'pedidos' ? 'Este cliente tem pedidos. Exclua ou troque o cliente dos pedidos primeiro.' : 'Não foi salvo.'}</p>}
    {admin && <form action={addClient} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><input name="name" required placeholder="Nome" className={field} /><input name="phone" placeholder="Telefone" className={field} /><Submit>Adicionar</Submit></form>}
    <ul className="divide-y rounded-xl border bg-card">{data?.map(c => <li key={c.id} className="p-3 text-sm"><Link href={`/pedidos?cliente=${c.id}`} className="font-medium text-primary">{c.name}</Link> · {c.phone}
      {admin && <details className="mt-1"><summary className="cursor-pointer text-primary">Editar</summary>
        <form action={updateClient} className="mt-2 grid gap-2"><input type="hidden" name="id" value={c.id} /><input name="name" required defaultValue={c.name} aria-label="Nome do cliente" className={field} /><input name="phone" defaultValue={c.phone ?? ''} aria-label="Telefone do cliente" className={field} /><Submit>Salvar</Submit></form>
        <details className="mt-2"><summary className="cursor-pointer text-destructive">Excluir</summary><form action={deleteClient}><input type="hidden" name="id" value={c.id} /><Pending label="Confirmar exclusão" className="font-medium text-destructive">Confirmar exclusão</Pending></form></details></details>}</li>)}{!data?.length && <li className="p-3 text-sm">Nenhum cliente.</li>}</ul></AppShell>
}
