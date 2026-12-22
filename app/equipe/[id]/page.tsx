import Link from 'next/link'
import { notFound } from 'next/navigation'
import { updateEmployee } from '@/app/actions'
import { Submit, field } from '@/components/auth-card'
import { AppShell } from '@/components/shell'
import { adminClient, requireProfile } from '@/lib/supabase/server'
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireProfile(true)
  const { data: p } = await adminClient().from('profiles').select('*').eq('id', (await params).id).single()
  if (!p) notFound()
  return <AppShell admin><h1 className="text-2xl font-semibold">{p.full_name}</h1><p className="text-sm">{p.email}</p>
    <form action={updateEmployee} className="grid max-w-md gap-3"><input type="hidden" name="id" value={p.id} />
      {[['nome', 'Nome', p.full_name], ['telefone', 'Telefone', p.phone], ['cargo', 'Cargo', p.job_title], ['setor', 'Setor', p.sector]].map(([n, l, v]) => <label key={n} className="text-sm">{l}<input name={n} defaultValue={v ?? ''} required={n === 'nome'} className={field} /></label>)}
      <select name="funcao" defaultValue={p.role} aria-label="Função" className={field}><option value="employee">Funcionário</option><option value="admin">Administrador</option></select><Submit>Salvar</Submit></form>
    <Link href={`/relatorios?id=${p.id}`} className="text-primary">Ver relatório →</Link></AppShell>
}
