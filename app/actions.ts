'use server'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { adminClient, createClient, requireProfile } from '@/lib/supabase/server'

const text = (f: FormData, k: string) => String(f.get(k) ?? '').trim()
const go = (path: string, key: 'erro' | 'ok', msg: string): never => redirect(`${path}?${key}=${encodeURIComponent(msg)}`)
const site = () => process.env.NEXT_PUBLIC_SITE_URL!
const captcha = (f: FormData) => text(f, 'cf-turnstile-response') || undefined
/** Erros de proteção do Supabase: CAPTCHA recusado ou tentativas demais. */
const blocked = (e: { code?: string; status?: number } | null) =>
  e?.code === 'captcha_failed' ? 'Aguarde a verificação de segurança terminar e tente de novo.'
  : e?.status === 429 ? 'Muitas tentativas. Aguarde alguns minutos.' : null

export async function login(f: FormData) {
  const keep = f.get('manter') === 'on'
  ;(await cookies()).set('pp_remember', keep ? '1' : '0', { httpOnly: true, sameSite: 'lax', maxAge: keep ? 31536000 : undefined })
  const db = await createClient(keep)
  const { error } = await db.auth.signInWithPassword({ email: text(f, 'email'), password: String(f.get('senha')), options: { captchaToken: captcha(f) } })
  if (error) go('/login', 'erro', blocked(error) ?? 'E-mail ou senha incorretos.')
  redirect('/dashboard')
}
export async function logout() { await (await createClient()).auth.signOut(); redirect('/login') }
export async function recover(f: FormData) {
  const { error } = await (await createClient()).auth.resetPasswordForEmail(text(f, 'email'), { redirectTo: `${site()}/auth/confirm`, captchaToken: captcha(f) })
  const stop = blocked(error)
  if (stop) go('/recuperar', 'erro', stop)
  go('/recuperar', 'ok', 'Se o e-mail estiver cadastrado, você receberá um link.')
}
export async function confirm(f: FormData) {
  const type = text(f, 'type') === 'invite' ? 'invite' : 'recovery'
  const { error } = await (await createClient()).auth.verifyOtp({ type, token_hash: text(f, 'token_hash') })
  if (error) go('/login', 'erro', 'Link inválido ou expirado. Peça um novo.')
  redirect('/definir-senha')
}
export async function setPassword(f: FormData) {
  const password = String(f.get('senha'))
  if (password.length < 8 || password !== f.get('confirmacao')) go('/definir-senha', 'erro', 'Use 8 ou mais caracteres e repita a mesma senha.')
  const { error } = await (await createClient()).auth.updateUser({ password })
  if (error) go('/definir-senha', 'erro', 'Não foi possível salvar a senha.')
  redirect('/dashboard')
}
export async function createEmployee(f: FormData) {
  await requireProfile(true)
  const email = text(f, 'email'), admin = adminClient()
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo: `${site()}/auth/confirm` })
  if (error || !data.user) go('/equipe', 'erro', `Convite não enviado: ${error?.message}`)
  const { error: dbError } = await admin.from('profiles').insert({
    id: data.user!.id, email, full_name: text(f, 'nome'), phone: text(f, 'telefone'),
    job_title: text(f, 'cargo'), sector: text(f, 'setor'),
    role: text(f, 'funcao') === 'admin' ? 'admin' : 'employee', active: text(f, 'status') !== 'inativo',
  })
  if (dbError) { await admin.auth.admin.deleteUser(data.user!.id); go('/equipe', 'erro', 'Falha ao salvar o funcionário. Cadastro desfeito.') }
  if (text(f, 'status') === 'inativo') await admin.auth.admin.updateUserById(data.user!.id, { ban_duration: '876000h' })
  go('/equipe', 'ok', 'Funcionário cadastrado e convite enviado.')
}
export async function resend(f: FormData) {
  await requireProfile(true)
  const { error } = await adminClient().auth.admin.inviteUserByEmail(text(f, 'email'), { redirectTo: `${site()}/auth/confirm` })
  go('/equipe', error ? 'erro' : 'ok', error ? `Não reenviado: ${error.message}` : 'Convite reenviado.')
}
export async function toggle(f: FormData) {
  const me = await requireProfile(true)
  const id = text(f, 'id'), active = text(f, 'active') === 'true', admin = adminClient()
  if (id === me.id) go('/equipe', 'erro', 'Você não pode desativar a própria conta.')
  // Primeiro o perfil: desativar corta o acesso ao banco na hora.
  const saved = await admin.from('profiles').update({ active }).eq('id', id)
  const error = saved.error ?? (await admin.auth.admin.updateUserById(id, { ban_duration: active ? 'none' : '876000h' })).error
  go('/equipe', error ? 'erro' : 'ok', error ? error.message : 'Acesso atualizado.')
}
export async function updateEmployee(f: FormData) {
  const me = await requireProfile(true), id = text(f, 'id')
  const { error } = await adminClient().from('profiles').update({ full_name: text(f, 'nome'), phone: text(f, 'telefone'), job_title: text(f, 'cargo'), sector: text(f, 'setor'), ...(id !== me.id && { role: text(f, 'funcao') === 'admin' ? 'admin' : 'employee' }) }).eq('id', id)
  go('/equipe', error ? 'erro' : 'ok', error ? error.message : 'Dados atualizados.')
}
