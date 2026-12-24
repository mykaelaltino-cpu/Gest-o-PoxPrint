import { allowedKinds } from '@/lib/jornada'
import { Editor } from '@/components/editor'
import { addTime } from '../edit'
import { Submit, field } from '@/components/auth-card'
import { clock } from '../modules'
import { AppShell } from '@/components/shell'
import { createClient, requireProfile } from '@/lib/supabase/server'
export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const me = await requireProfile(), { erro } = await searchParams
  const { data, error } = await (await createClient()).from('time_entries').select('*, profiles(full_name)').order('at', { ascending: false }).limit(100)
  const { data: people } = me.role === 'admin' ? await (await createClient()).from('profiles').select('id, full_name') : { data: null }
  const { kinds } = await allowedKinds(await createClient(), me.id)
  return <AppShell admin={me.role === 'admin'}><h1 className="text-2xl font-semibold">Controle de Jornada</h1>
    {(erro || error) && <p role="alert" className="text-destructive">{error ? 'Erro no banco: ' + error.message : erro === 'ordem' ? 'Agora o próximo registro é: ' + kinds.join(' ou ') : 'Não foi possível salvar.'}</p>}
    <div className="flex flex-wrap gap-2">{kinds.map(k => <form key={k} action={clock}><input type="hidden" name="kind" value={k} /><Submit>{k}</Submit></form>)}</div>
    {people && <details className="rounded-xl border bg-card p-4 text-sm"><summary>Adicionar registro esquecido</summary><form action={addTime} className="mt-3 grid gap-2 sm:grid-cols-4"><select name="user" className={field}>{people.map(x => <option key={x.id} value={x.id}>{x.full_name}</option>)}</select><select name="kind" className={field}>{['Entrada', 'Intervalo', 'Retorno', 'Saída'].map(k => <option key={k}>{k}</option>)}</select><input name="at" type="datetime-local" required className={field} /><Submit>Salvar</Submit></form></details>}
    {!data?.length && <p className="text-sm text-muted-foreground">Nenhum registro.</p>}
    <ul className="divide-y rounded-xl border bg-card">{data?.map(r => <li key={r.id} className="p-3 text-sm">{new Date(r.at).toLocaleString('pt-BR', { timeZone: 'America/Cuiaba' })} · {r.kind} · {r.profiles?.full_name}{people && <Editor table="time_entries" id={r.id} path="/jornada" values={{ kind: r.kind, at: new Date(r.at).toLocaleString('sv-SE', { timeZone: 'America/Cuiaba' }).slice(0, 16).replace(' ', 'T') }} />}</li>)}</ul></AppShell>
}
