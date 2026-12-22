import { confirm } from '../../actions'
import { Shell, Submit, Password, field } from '@/components/auth-card'
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams
  return <Shell title="Confirmar acesso"><form action={confirm} className="grid gap-4">
    <input type="hidden" name="token_hash" value={q.token_hash ?? ''} /><input type="hidden" name="type" value={q.type ?? ''} /><Submit>Continuar</Submit></form></Shell>
}
