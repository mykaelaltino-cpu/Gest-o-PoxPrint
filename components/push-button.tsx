'use client'
import { useEffect, useState } from 'react'
import { subscribe } from '@/app/business'

const limit = <T,>(p: Promise<T>, ms = 20000) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error('demorou demais')), ms))])

export function PushButton() {
  const [msg, setMsg] = useState('')
  const [on, setOn] = useState(true)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'granted') enable()
    else setOn(false)
  }, [])
  async function enable() {
    let step = 'verificar o aparelho'
    setBusy(true)
    try {
      if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('este navegador não tem notificações (no iPhone, abra pelo ícone instalado)')
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim()
      if (!key) throw new Error('a chave pública não entrou nesta publicação (faça Redeploy)')
      step = 'pedir permissão'
      setMsg('1/4 Aguardando a permissão…')
      const permission = await limit(Notification.requestPermission())
      if (permission !== 'granted') throw new Error(permission === 'denied' ? 'as notificações estão bloqueadas nas configurações do aparelho ou navegador' : 'a permissão não foi respondida')
      step = 'preparar o app'
      setMsg('2/4 Preparando o app…')
      await limit(navigator.serviceWorker.register('/sw.js'))
      const reg = await limit(navigator.serviceWorker.ready)
      step = 'inscrever o aparelho'
      setMsg('3/4 Inscrevendo o aparelho…')
      // Inscrição feita com outra chave precisa ser desfeita antes.
      const old = await reg.pushManager.getSubscription()
      const used = old?.options.applicationServerKey
      if (old && used && btoa(String.fromCharCode(...new Uint8Array(used))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') !== key) await old.unsubscribe()
      const sub = await limit(reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }))
      step = 'salvar no banco'
      setMsg('4/4 Salvando…')
      if (!(await limit(subscribe(JSON.parse(JSON.stringify(sub)))))) throw new Error('o banco recusou')
      setOn(true)
      setMsg('')
    } catch (e) {
      setOn(false)
      setMsg(`Erro ao ${step}: ${e instanceof Error ? e.message : e}`)
    } finally { setBusy(false) }
  }
  if (on && !msg) return null
  return <div><button type="button" onClick={enable} disabled={busy} className="rounded-lg bg-primary px-4 py-3 text-sm text-primary-foreground disabled:opacity-60">{busy ? 'Ativando…' : 'Ativar notificações'}</button><p role="status" className="mt-2 text-sm">{msg}</p></div>
}
