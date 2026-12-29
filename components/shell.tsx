import { cookies } from 'next/headers'
import Image from 'next/image'
import { Nav } from './nav'
import { Live } from './live'
import { PushButton } from './push-button'
import { LogoutButton } from './logout-button'

export const modules: Record<string, string> = { 'meu-dia': 'Meu Dia', agenda: 'Agenda', projetos: 'Projetos', metas: 'Metas', jornada: 'Controle de Jornada', relatorios: 'Relatórios', configuracoes: 'Configurações' }
export async function AppShell({ admin, children }: { admin: boolean; children: React.ReactNode }) {
  const links = [['/dashboard', 'Dashboard'], ['/tarefas', 'Tarefas'], ['/avisos', 'Avisos'], ['/pedidos', 'Pedidos'], ['/clientes', 'Clientes'], ...(admin ? [['/financeiro', 'Financeiro']] : []), ...(admin ? [['/equipe', 'Equipe']] : []), ...Object.entries(modules).map(([k, v]) => ['/' + k, v])]
  const menu = <nav className="grid gap-1"><Nav links={links} /><LogoutButton /></nav>
  const brand = <span className="flex items-center gap-3 font-semibold text-white"><Image src="/logo.jpg" alt="" width={44} height={44} className="rounded-lg" /> Pox Print Gestão</span>
  const stripe = <div className="h-1 bg-[linear-gradient(90deg,#00aeef_33%,#e6007e_33%_66%,#ffde00_66%)]" />
  const keep = (await cookies()).get('pp_remember')?.value !== '0'
  return <div className="min-h-screen lg:pl-60">
    <aside className="fixed inset-y-0 left-0 hidden w-60 overflow-y-auto bg-[#0d0f14] p-4 lg:block"><p className="mb-6">{brand}</p>{menu}</aside>
    <details className="bg-[#0d0f14] p-4 text-white lg:hidden"><summary className="cursor-pointer">{brand}</summary><div className="mt-3">{menu}</div></details>
    {stripe}<Live keep={keep} /><main className="mx-auto grid max-w-6xl gap-6 p-4 sm:p-8"><PushButton />{children}</main></div>
}
