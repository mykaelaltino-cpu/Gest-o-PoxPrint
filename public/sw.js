// Sem cache: dados da empresa não ficam guardados no aparelho.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('push', e => { const n = e.data.json(); e.waitUntil(self.registration.showNotification('Pox Print', { body: n.title, icon: '/icon-192.png', data: n.url, tag: String(n.id), vibrate: [200, 100, 200] })) })
self.addEventListener('notificationclick', e => {
  e.notification.close()
  const url = new URL(e.notification.data || '/avisos', self.location.origin).href
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async list => {
    if (!list.length) return self.clients.openWindow(url)
    try { const page = await list[0].navigate(url); return (page || list[0]).focus() }
    catch { return self.clients.openWindow(url) }
  }))
})
