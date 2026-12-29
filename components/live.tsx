'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createBrowserClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr'

// Lida a cada gravação: o cliente do navegador é único e vive entre um login e outro.
let keepSession = true

export function Live({ keep }: { keep: boolean }) {
  const router = useRouter()
  const [toast, setToast] = useState<{ title: string; url: string } | null>(null)
  useEffect(() => {
    keepSession = keep
    const db = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      cookies: {
        getAll: () => parseCookieHeader(document.cookie).map(c => ({ name: c.name, value: c.value ?? '' })),
        // Sem "Manter sessão", a renovação não pode deixar o login salvo no aparelho.
        setAll: list => list.forEach(({ name, value, options }) => {
          document.cookie = serializeCookieHeader(name, value, keepSession || !value ? options : { ...options, maxAge: undefined, expires: undefined })
        }),
      },
    })
    let timer: ReturnType<typeof setTimeout>, channel: ReturnType<typeof db.channel> | undefined, closed = false
    const refresh = () => { clearTimeout(timer); timer = setTimeout(() => router.refresh(), 300) }
    db.auth.getSession().then(async ({ data }) => {
      if (!data.session || closed) return
      await db.realtime.setAuth(data.session.access_token)
      if (closed) return
      channel = db.channel('ao-vivo').on('postgres_changes', { event: '*', schema: 'public' }, p => {
        if (p.table === 'notifications' && p.eventType === 'INSERT') setToast(p.new as { title: string; url: string })
        // "sent" muda só por causa do push: não recarrega a tela.
        if (p.table !== 'notifications' || p.eventType === 'INSERT') refresh()
      }).subscribe()
    })
    const visible = () => { if (document.visibilityState === 'visible') refresh() }
    document.addEventListener('visibilitychange', visible)
    return () => { closed = true; clearTimeout(timer); document.removeEventListener('visibilitychange', visible); if (channel) db.removeChannel(channel) }
  }, [router, keep])
  return toast && <div role="status" className="fixed inset-x-4 bottom-4 z-50 flex gap-3 rounded-xl border bg-card p-4 text-sm shadow-lg sm:left-auto sm:w-96"><Link href={toast.url} onClick={() => setToast(null)} className="flex-1 font-medium">🔔 {toast.title}</Link><button aria-label="Fechar aviso" onClick={() => setToast(null)}>✕</button></div>
}
