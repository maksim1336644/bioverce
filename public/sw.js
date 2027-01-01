// Keep the last complete build available for offline navigation.
const CACHE = 'bioverce-v3'
const scope = self.registration.scope
const shell = new URL('index.html', scope).href

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    const page = await fetch(shell, { cache: 'reload' })
    if (!page.ok) throw new Error('Missing app shell')
    const html = await page.clone().text()
    const assets = Array.from(html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g),
      match => new URL(match[1], scope).href)
    await cache.addAll([...new Set([...assets, './icon.svg', './manifest.webmanifest'])])
    await cache.put(shell, page)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k.startsWith('bioverce-') && k !== CACHE).map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(scope)) return
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(async () => (await caches.open(CACHE)).match(shell)))
  } else if (req.url.startsWith(scope + 'assets/') || [scope+'icon.svg', scope+'manifest.webmanifest'].includes(req.url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE)
      return await cache.match(req) || fetch(req)
    })())
  }
})
