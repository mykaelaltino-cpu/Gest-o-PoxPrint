import Link from 'next/link'
import { login } from '../actions'
import { Captcha } from '@/components/captcha'
import { Shell, Submit, Password, field } from '@/components/auth-card'
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams
  return <Shell title="Entrar" erro={['E-mail ou senha incorretos.', 'Link inválido ou expirado. Peça um novo.', 'Conta sem acesso. Fale com o administrador.', 'Aguarde a verificação de segurança terminar e tente de novo.', 'Muitas tentativas. Aguarde alguns minutos.'].find(m => m === q.erro)}><form action={login} className="grid gap-4">
    <label className="grid gap-1.5 text-sm font-medium">E-mail<input name="email" type="email" required className={field} /></label>
    <Password />
    <label className="flex gap-2 text-sm"><input type="checkbox" name="manter" defaultChecked /> Manter sessão</label>
    <Captcha />
    <Submit>Entrar</Submit><Link href="/recuperar" className="text-center text-sm text-primary">Esqueci minha senha</Link>
  </form></Shell>
}
