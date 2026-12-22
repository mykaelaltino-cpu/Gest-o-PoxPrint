import { setPassword } from '../actions'
import { Shell, Submit, Password, field } from '@/components/auth-card'
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  return <Shell title="Definir senha" erro={(await searchParams).erro}><form action={setPassword} className="grid gap-4">
    <Password label="Nova senha" /><Password name="confirmacao" label="Repita a senha" /><Submit>Salvar</Submit></form></Shell>
}
