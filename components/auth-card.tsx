'use client'
import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { Eye, EyeOff } from 'lucide-react'

export const field = 'h-11 w-full rounded-lg border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40'
export function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus()
  return <button disabled={pending} className="h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60">{pending ? 'Aguarde…' : children}</button>
}
export function Password({ name = 'senha', label = 'Senha' }) {
  const [show, setShow] = useState(false)
  return <label className="grid gap-1.5 text-sm font-medium">{label}<span className="relative">
    <input name={name} type={show ? 'text' : 'password'} required className={field + ' pr-11'} />
    <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar senha' : 'Mostrar senha'} className="absolute right-3 top-3">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
  </span></label>
}
export function Shell({ title, erro, ok, children }: { title: string; erro?: string; ok?: string; children: React.ReactNode }) {
  return <main className="grid min-h-screen place-items-center p-5"><div className="w-full max-w-sm rounded-xl border bg-card p-7">
    <p className="mb-6 flex items-center gap-2 font-semibold text-primary"><img src="/logo.jpg" alt="" width={56} height={56} className="rounded-lg" /> Pox Print Gestão</p>
    <h1 className="mb-5 text-xl font-semibold">{title}</h1>
    {erro && <p role="alert" className="mb-4 text-sm text-destructive">{erro}</p>}
    {ok && <p role="status" className="mb-4 text-sm text-primary">{ok}</p>}
    {children}</div></main>
}
