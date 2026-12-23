'use client'
import { useState } from 'react'
import { testPush } from '@/app/business'
export function TestPush() {
  const [msg, setMsg] = useState('')
  async function run() {
    setMsg('Feche ou minimize o app agora. O teste sai em 8 segundos…')
    await new Promise(r => setTimeout(r, 8000))
    try { setMsg(await testPush()) } catch { setMsg('Não foi possível testar.') }
  }
  return <div><button type="button" onClick={run} className="rounded-lg border bg-card px-4 py-2 text-sm">Testar notificação</button><p role="status" className="mt-2 break-words text-sm">{msg}</p></div>
}
