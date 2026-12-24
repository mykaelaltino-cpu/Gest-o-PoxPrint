/** Só os serviços de push dos navegadores: impede que o servidor chame outros endereços. */
export function isPushUrl(value: unknown) {
  try {
    const u = new URL(String(value))
    return u.protocol === 'https:' && !u.port && /(^|\.)(fcm\.googleapis\.com|android\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(u.hostname)
  } catch { return false }
}
