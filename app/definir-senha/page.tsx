import { setPassword } from '../actions'
import { Shell, Submit, Password, field } from '@/components/auth-card'
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  return <Shell title="Definir senha" erro={await searchParams.then(q => ['Use 8 ou mais caracteres e repita a mesma senha.', 'Não foi possível salvar a senha.'].find(m => m === q.erro))}><form action={setPassword} className="grid gap-4">
    <Password label="Nova senha" /><Password name="confirmacao" label="Repita a senha" /><Submit>Salvar</Submit></form></Shell>
}
