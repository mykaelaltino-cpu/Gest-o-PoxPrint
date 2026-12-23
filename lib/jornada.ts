import { today } from './tasks'
import type { createClient } from './supabase/server'
const next: Record<string, string[]> = { Entrada: ['Intervalo', 'Saída'], Intervalo: ['Retorno'], Retorno: ['Intervalo', 'Saída'] }
/** Só o dia de hoje conta: uma Saída esquecida ontem não trava o registro. */
export async function allowedKinds(db: Awaited<ReturnType<typeof createClient>>, user: string) {
  const { data, error } = await db.from('time_entries').select('kind').eq('user_id', user).gte('at', `${today()}T00:00:00-04:00`).order('at', { ascending: false }).limit(1)
  return { kinds: next[data?.[0]?.kind] ?? ['Entrada'], error }
}
