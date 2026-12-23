'use client'
import { useEffect, useState } from 'react'
import { subscribe } from '@/app/business'
export function PushButton() {
  const [msg, setMsg] = useState('')
  const [on, setOn] = useState(true)
  useEffect(() => {
    if (!('Notification' in window)) return
    // Já autorizado: revalida a inscrição sem pedir nada.
    if (Notification.permission === 'granted') enable()
    else setOn(false)
  }, [])
  async function enable() {
    try {
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      if (!key) return setMsg('Falta configurar as chaves de notificação na Vercel.')
      if ((await Notification.requestPermission()) !== 'granted') return setMsg('Permissão não concedida.')
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
      const ok = await subscribe(JSON.parse(JSON.stringify(sub)))
      setOn(ok)
      setMsg(ok ? '' : 'Não foi possível salvar.')
    } catch { setOn(false); setMsg('Este aparelho não aceitou. No iPhone, abra pelo ícone instalado.') }
  }
  if (on && !msg) return null
  return <div><button onClick={enable} className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground">Ativar notificações</button><p role="status" className="mt-2 text-sm">{msg}</p></div>
}
