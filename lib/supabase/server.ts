import { createServerClient } from '@supabase/ssr'
import { createClient as createAdmin } from '@supabase/supabase-js'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function createClient(remember?: boolean) {
  const store = await cookies()
  const keep = remember ?? store.get('pp_remember')?.value !== '0'
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) =>
        store.set(name, value, keep || !value ? options : { ...options, maxAge: undefined, expires: undefined })) } catch {} },
    },
  })
}
/** Somente no servidor: usa a service role. */
export const adminClient = () => createAdmin(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } })

const current = cache(async () => {
  const db = await createClient()
  const { data } = await db.auth.getClaims()
  if (!data) return null
  return { aal: data.claims.aal, profile: (await db.from('profiles').select('*').eq('id', data.claims.sub).single()).data }
})
export async function requireProfile(admin = false) {
  const found = await current()
  if (!found) redirect('/login')
  const { profile, aal } = found
  if (!profile?.active) redirect('/login?erro=Conta sem acesso. Fale com o administrador.')
  // Admin só entra depois do código do autenticador.
  if (profile.role === 'admin' && aal !== 'aal2') redirect('/verificar')
  if (admin && profile.role !== 'admin') redirect('/dashboard')
  return profile
}
