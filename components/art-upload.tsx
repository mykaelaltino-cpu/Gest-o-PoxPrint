'use client'
import { useState } from 'react'
import { saveArt, uploadUrl } from '@/app/business'
export function ArtUpload({ order }: { order: string }) {
  const [msg, setMsg] = useState('')
  async function send(file?: File) {
    if (!file) return
    if (file.size > 25 * 1024 * 1024) return setMsg('Arquivo maior que 25 MB.')
    setMsg('Enviando…')
    try {
      const u = await uploadUrl(order, file.name)
      const ok = u && (await fetch(u.url, { method: 'PUT', body: file, headers: { 'content-type': file.type || 'application/octet-stream' } })).ok
      setMsg(ok && (await saveArt(order, u.path)) ? 'Arte anexada.' : 'Falha no envio.')
    } catch { setMsg('Falha no envio.') }
  }
  return <label className="grid gap-1 text-sm">Anexar arte (até 25 MB)<input type="file" onChange={e => send(e.target.files?.[0])} /><span role="status">{msg}</span></label>
}
