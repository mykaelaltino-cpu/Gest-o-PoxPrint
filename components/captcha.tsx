'use client'
import Script from 'next/script'
import { useCallback, useEffect, useRef } from 'react'
import { useFormStatus } from 'react-dom'

type Turnstile = { render: (el: HTMLElement, options: { sitekey: string }) => string; reset: (id: string) => void; remove: (id: string) => void }
declare global { interface Window { turnstile?: Turnstile } }

/** Cloudflare Turnstile. Sem a chave pública, não aparece nada. */
export function Captcha() {
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const box = useRef<HTMLDivElement>(null), id = useRef('')
  const { pending } = useFormStatus(), sent = useRef(false)
  const render = useCallback(() => {
    if (sitekey && box.current && window.turnstile && !id.current) id.current = window.turnstile.render(box.current, { sitekey })
  }, [sitekey])
  useEffect(() => {
    render()
    return () => { if (id.current) window.turnstile?.remove(id.current); id.current = '' }
  }, [render])
  // Cada código vale uma vez só: depois de enviar, pede outro.
  useEffect(() => {
    if (pending) sent.current = true
    else if (sent.current && id.current) { sent.current = false; window.turnstile?.reset(id.current) }
  }, [pending])
  if (!sitekey) return null
  return <>
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={render} />
    <div ref={box} className="min-h-16" />
  </>
}
