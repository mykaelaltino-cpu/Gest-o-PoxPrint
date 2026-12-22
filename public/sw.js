// Sem cache: dados da empresa não ficam guardados no aparelho.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('push', e => { const n = e.data.json(); e.waitUntil(self.registration.showNotification('Pox Print', { body: n.title, icon: '/icon-192.png', data: n.url })) })
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.openWindow(e.notification.data)) })
