// Keep the last complete build available for offline navigation.
const CACHE = 'bioverce-labs-index-CAHpObhb.js'
const scope = self.registration.scope
const shell = new URL('index.html', scope).href

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    const page = await fetch(shell, { cache: 'reload' })
    if (!page.ok) throw new Error('Missing app shell')


    const files = await (await fetch('./offline.json', {cache:'reload'})).json()
    await cache.addAll(files.map(file => new URL(file,scope).href))
    await cache.addAll(['./icon.svg', './manifest.webmanifest'])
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
  } else if (req.url.startsWith(scope + 'assets/') || req.url.startsWith(scope + 'slides/') || [scope+'icon.svg', scope+'manifest.webmanifest'].includes(req.url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE)
      const saved = await cache.match(req)
      if (saved) return saved
      const response = await fetch(req)
      if (response.ok) await cache.put(req, response.clone()).catch(() => {})
      return response
    })())
  }
})
