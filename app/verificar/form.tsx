'use client'
import { useEffect, useState } from 'react'
import { field } from '@/components/auth-card'
import { logout } from '../actions'
import { startMfa, verifyMfa } from './actions'

export function MfaForm({ next }: { next: string }) {
  const [mfa, setMfa] = useState<Awaited<ReturnType<typeof startMfa>>>()
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { startMfa().then(setMfa).catch(() => setMsg('Não foi possível carregar.')) }, [])
  async function send() {
    if (!mfa?.factorId || busy) return
    setBusy(true); setMsg('')
    try {
      if (await verifyMfa(mfa.factorId, code)) return window.location.assign(next)
      setMsg('Código incorreto ou expirado.')
    } catch { setMsg('Não foi possível verificar.') }
    setBusy(false)
  }
  return <div className="grid gap-4 text-sm">
    {!mfa && !msg && <p>Carregando…</p>}
    {mfa?.qr && <>
      <p>1. Instale o Google Authenticator (ou similar) no celular.<br />2. Leia o QR Code. 3. Digite os 6 números.</p>
      <img src={mfa.qr} alt="QR Code para o aplicativo autenticador" width={200} height={200} className="mx-auto bg-white" />
      <p className="break-all">Sem câmera? Digite esta chave no aplicativo: <b>{mfa.secret}</b></p>
    </>}
    {mfa?.factorId && <>
      <input value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} onKeyDown={e => e.key === 'Enter' && send()} inputMode="numeric" autoComplete="one-time-code" aria-label="Código de 6 números" placeholder="Código de 6 números" className={field} />
      <button type="button" onClick={send} disabled={busy || code.length !== 6} className="h-11 rounded-lg bg-primary px-4 font-medium text-primary-foreground disabled:opacity-60">{busy ? 'Verificando…' : 'Confirmar'}</button>
    </>}
    {(msg || mfa?.error) && <p role="alert" className="text-destructive">{msg || mfa?.error}</p>}
    <form action={logout}><button className="text-primary">Sair</button></form>
  </div>
}
