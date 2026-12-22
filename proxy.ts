import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req })
  const keep = req.cookies.get('pp_remember')?.value !== '0'
  const db = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(c => req.cookies.set(c.name, c.value))
        res = NextResponse.next({ request: req })
        list.forEach(c => res.cookies.set(c.name, c.value, keep || !c.value ? c.options : { ...c.options, maxAge: undefined, expires: undefined }))
      },
    },
  })
  const { data: { user } } = await db.auth.getUser()
  const open = ['/login', '/recuperar', '/auth'].some(p => req.nextUrl.pathname.startsWith(p))
  return !user && !open ? NextResponse.redirect(new URL('/login', req.url)) : res
}
export const config = { matcher: ['/((?!_next|sw\\.js|manifest\\.webmanifest|.*\\.(?:png|svg|jpg|ico)$).*)'] }
