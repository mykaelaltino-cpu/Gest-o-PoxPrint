'use server'
import { createClient } from '@/lib/supabase/server'

/** Diz se falta só digitar o código ou se é preciso cadastrar o aplicativo autenticador. */
export async function startMfa() {
  const db = await createClient()
  const { data, error } = await db.auth.mfa.listFactors()
  if (error) return { error: 'Não foi possível carregar. Entre novamente.' }
  const ready = data.totp[0]
  if (ready) return { factorId: ready.id }
  // Cadastro abandonado no meio é descartado antes de gerar outro QR Code.
  for (const f of data.all.filter(f => f.status !== 'verified')) await db.auth.mfa.unenroll({ factorId: f.id })
  const created = await db.auth.mfa.enroll({ factorType: 'totp', friendlyName: `Pox Print ${Date.now()}` })
  if (created.error) return { error: 'Não foi possível gerar o QR Code. Tente de novo.' }
  return { factorId: created.data.id, qr: created.data.totp.qr_code, secret: created.data.totp.secret }
}
export async function verifyMfa(factorId: string, code: string) {
  if (!/^\d{6}$/.test(code)) return false
  const db = await createClient()
  return !(await db.auth.mfa.challengeAndVerify({ factorId, code })).error
}
