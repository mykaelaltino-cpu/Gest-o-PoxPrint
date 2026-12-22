import Link from 'next/link'
import { PushButton } from '@/components/push-button'
import { readAll } from '../business'
import { AppShell } from '@/components/shell'
import { Submit, field } from '@/components/auth-card'
import { createClient, requireProfile } from '@/lib/supabase/server'
export default async function Page() {
  const me = await requireProfile()
  const { data, error } = await (await createClient()).from('notifications').select('*').eq('user_id', me.id).order('id', { ascending: false }).limit(50)
  return <AppShell admin={me.role === 'admin'}><h1 className="text-2xl font-semibold">Avisos</h1><PushButton />
    {error && <p role="alert" className="text-destructive">Rode o atualizacao-3.sql no Supabase.</p>}
    <form action={readAll}><Submit>Marcar como lidos</Submit></form>
    {!data?.length && <p className="text-sm text-muted-foreground">Nenhum aviso.</p>}
    <ul className="grid gap-2">{data?.map(n => <li key={n.id}><Link href={n.url} className={`block rounded-lg border bg-card p-3 text-sm ${n.read ? 'text-muted-foreground' : 'font-medium'}`}>{n.title}</Link></li>)}</ul></AppShell>
}
