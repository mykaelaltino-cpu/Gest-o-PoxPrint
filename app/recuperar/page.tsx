import { recover } from '../actions'
import { Captcha } from '@/components/captcha'
import { Shell, Submit, Password, field } from '@/components/auth-card'
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams
  return <Shell title="Recuperar senha" erro={['Aguarde a verificação de segurança terminar e tente de novo.', 'Muitas tentativas. Aguarde alguns minutos.'].find(m => m === q.erro)} ok={q.ok ? 'Se o e-mail estiver cadastrado, você receberá um link.' : undefined}><form action={recover} className="grid gap-4">
    <input name="email" type="email" required placeholder="Seu e-mail" className={field} /><Captcha /><Submit>Enviar link</Submit></form></Shell>
}
