import { createServerClient } from '@supabase/ssr'
import { createClient as createAdmin } from '@supabase/supabase-js'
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

export async function requireProfile(admin = false) {
  const db = await createClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await db.from('profiles').select('*').eq('id', user.id).single()
  if (!profile?.active) redirect('/login?erro=Conta sem acesso. Fale com o administrador.')
  if (admin && profile.role !== 'admin') redirect('/dashboard')
  return profile
}
