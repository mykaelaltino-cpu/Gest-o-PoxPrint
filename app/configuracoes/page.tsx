import Link from 'next/link'
import { Submit, field } from '@/components/auth-card'
import { AppShell } from '@/components/shell'
import { requireProfile } from '@/lib/supabase/server'
import { saveProfile } from '../modules'
export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const me = await requireProfile()
  return <AppShell admin={me.role === 'admin'}><h1 className="text-2xl font-semibold">Configurações</h1>
    {(await searchParams).erro && <p role="alert" className="text-destructive">Não foi possível salvar.</p>}
    <form action={saveProfile} className="grid max-w-md gap-3"><input name="nome" required defaultValue={me.full_name} aria-label="Nome" className={field} /><input name="telefone" defaultValue={me.phone ?? ''} placeholder="Telefone" aria-label="Telefone" className={field} /><Submit>Salvar</Submit></form>
    <Link href="/definir-senha" className="text-sm text-primary">Trocar senha</Link></AppShell>
}
