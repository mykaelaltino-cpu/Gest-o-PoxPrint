// Sem cache: dados da empresa não ficam guardados no aparelho.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
