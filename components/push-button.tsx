'use client'
import { useState } from 'react'
import { subscribe } from '@/app/business'
export function PushButton() {
  const [msg, setMsg] = useState('')
  async function enable() {
    try {
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      if (!key) return setMsg('Falta configurar as chaves de notificação na Vercel.')
      if ((await Notification.requestPermission()) !== 'granted') return setMsg('Permissão não concedida.')
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
      setMsg((await subscribe(JSON.parse(JSON.stringify(sub)))) ? 'Notificações ativadas neste aparelho.' : 'Não foi possível salvar.')
    } catch { setMsg('Este aparelho não aceitou. No iPhone, abra pelo ícone instalado.') }
  }
  return <div><button onClick={enable} className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground">Ativar notificações</button><p role="status" className="mt-2 text-sm">{msg}</p></div>
}
