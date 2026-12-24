'use client'
import { logout } from '@/app/actions'

export function LogoutButton() {
  async function leave() {
    // Aparelho compartilhado não continua recebendo os avisos desta conta.
    try {
      const reg = await navigator.serviceWorker?.getRegistration()
      await (await reg?.pushManager.getSubscription())?.unsubscribe()
    } catch {}
    await logout()
  }
  return <form action={leave}><button className="px-3 py-2 text-sm text-white/50">Sair</button></form>
}
