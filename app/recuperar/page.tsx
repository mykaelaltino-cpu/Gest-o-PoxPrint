import { recover } from '../actions'
import { Shell, Submit, Password, field } from '@/components/auth-card'
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  return <Shell title="Recuperar senha" ok={(await searchParams).ok ? 'Se o e-mail estiver cadastrado, você receberá um link.' : undefined}><form action={recover} className="grid gap-4">
    <input name="email" type="email" required placeholder="Seu e-mail" className={field} /><Submit>Enviar link</Submit></form></Shell>
}
