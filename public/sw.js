// Keeps MangoMeow on the phone so it opens and runs with no signal and no data.
// - The app shell (pages, scripts, styles, font) is saved on install, and again when a family downloads a weekly pack.
// - Pages: network first, falling back to the saved copy. Built files: saved copy first (their names change each release).
// - Pack media (/packs/...) live in their own cache, which updates never clear.
// - API calls are never cached: answers wait in the app's own queue instead.
const BUILD = '__MM_BUILD__'
const BISAYA_CACHE = 'mangomeow-bisaya-v1'
const SHELL_PREFIX = 'mangomeow-shell-'
const SHELL_CACHE = SHELL_PREFIX + BUILD
const PAGES = [
  '/', '/games/mango-links', '/games/word-trails', '/games/mango-pairs', '/games/mango-pop', '/learn', '/teacher', '/assets/mango-ce12678e.svg', '/favicon.svg?v=3', '/manifest.webmanifest',
  '/type/baloo-800.woff2', '/type/caveat-700.woff2',
]

// A successful status alone is insufficient. A proxy or an old worker may
// have saved the HTML fallback under a JavaScript or stylesheet URL.
function usable(path, response) {
  if (response?.status !== 200) return false
  const mime = response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()
  if (path.endsWith('.js')) return /^(?:application|text)\/(?:javascript|ecmascript)$/.test(mime)
  if (path.endsWith('.css')) return mime === 'text/css'
  if (path.startsWith('/assets/') || path.includes('.')) return mime !== 'text/html'
  return mime === 'text/html'
}

async function fetchAsset(request, path) {
  const response = await fetch(request)
  if (usable(path, response)) return response
  // Bypass both the browser HTTP cache and a stale edge response once.
  const url = new URL(request.url)
  url.searchParams.set('mm-retry', BUILD)
  const retry = await fetch(url, { cache: 'no-store' })
  if (usable(path, retry)) return retry
  return retry.ok ? Response.error() : retry
}

async function cacheShell() {
  const cache = await caches.open(SHELL_CACHE)
  const pages = await Promise.all(PAGES.map(async path => {
    const response = await fetch(path, { cache: 'no-store' })
    if (!usable(path, response)) throw Error('Unavailable shell file ' + path)
    const html = path.includes('.') ? '' : await response.clone().text()
    if (!path.includes('.') && !html.includes('<meta name="mm-build" content="' + BUILD + '">')) throw Error('Build changed during install')
    return { path, response, html }
  }))
  const assets = new Set([...pages[0].html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(m => m[1]))
  for (const path of assets) {
    const response = await fetchAsset(new Request(new URL(path, location.origin)), path)
    if (!response.ok) throw Error('Unavailable shell asset ' + path)
    if (path.endsWith('.css')) {
      for (const match of (await response.clone().text()).matchAll(/url\((\/assets\/[^)]+\.woff2)\)/g)) assets.add(match[1])
    }
    await cache.put(path, response)
  }
  // Only commit the pages once the matching entry script and styles are ready.
  await Promise.all(pages.map(({ path, response }) => cache.put(path, response)))
}

self.addEventListener('install', e => {
  e.waitUntil(cacheShell().then(() => self.skipWaiting()))
})

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const current = await caches.open(SHELL_CACHE)
    const chunks = new Set([/* __MM_CHUNKS__ */])
    // A game may have finished loading while the new worker was installing.
    // Keep only valid, still-current chunks. Leave packs and other caches alone.
    for (const key of await caches.keys()) {
      if (!key.startsWith(SHELL_PREFIX) || key === SHELL_CACHE) continue
      const old = await caches.open(key)
      for (const req of await old.keys()) {
        const path = new URL(req.url).pathname
        if (/^\/assets\/ceb-[a-f0-9]{20}\.mp3$/.test(path)) {
          const clip = await old.match(req)
          if (clip?.status === 200) await caches.open(BISAYA_CACHE).then(c=>c.put(req,clip)).catch(()=>{})
          continue
        }
        if (!chunks.has(path) || await current.match(req)) continue
        const response = await old.match(req)
        if (usable(path, response)) await current.put(req, response).catch(() => {})
      }
      await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('message', e => {
  if (e.data === 'cache-shell') e.waitUntil(cacheShell().catch(() => {}))
})

// Mobile audio players can probe just the first two bytes before playing.
// Answer those requests from the full MP3 saved with the weekly pack.
async function cachedAudio(clip, range) {
  const match = /^bytes=(\d+)-(\d*)$/.exec(range)
  if (!match || clip.status !== 200) return clip
  const data = await clip.blob()
  const start = Number(match[1])
  const end = match[2] ? Math.min(Number(match[2]), data.size - 1) : data.size - 1
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + data.size } })
  return new Response(data.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Content-Length': String(end - start + 1),
      'Content-Range': `bytes ${start}-${end}/${data.size}`,
    },
  })
}

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return

  // An installer must never be cached as a page or replaced by the offline lesson shell.
  if (url.pathname.endsWith('.apk')) return
  const range = e.request.headers.get('Range')
  // Save the full preview clip even when the player probes just two bytes.
  if (/^\/assets\/ceb-[a-f0-9]{20}\.mp3$/.test(url.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(BISAYA_CACHE).catch(() => null)
      let clip = await cache?.match(url.href).catch(() => undefined)
      if (!clip) {
        clip = await fetch(url.href)
        if (clip.status !== 200 || !clip.headers.get('Content-Type')?.startsWith('audio/')) return Response.error()
        await cache?.put(url.href, clip.clone()).catch(() => {})
      }
      return range ? cachedAudio(clip, range) : clip
    })())
    return
  }
  if (range && (url.pathname.startsWith('/packs/media/') || url.pathname.startsWith('/audio/helpers/')) && url.pathname.endsWith('.mp3')) {
    e.respondWith(caches.match(e.request).then(hit => hit ? cachedAudio(hit, range) : fetch(e.request)))
    return
  }

  // Check the path before mode, even when a script URL is opened in a tab.
  if (url.pathname.startsWith('/assets/')) {
    e.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE).catch(() => null)
      const hit = await cache?.match(e.request).catch(() => undefined)
      if (usable(url.pathname, hit)) return hit
      if (hit) await cache.delete(e.request).catch(() => {})
      const response = await fetchAsset(e.request, url.pathname)
      if (response.ok && cache) await cache.put(e.request, response.clone()).catch(() => {})
      return response
    })())
    return
  }

  if (e.request.mode === 'navigate') {
    const page = fetch(e.request, { cache: 'no-cache' })
    e.waitUntil(page.then(async response => {
      if (!response.ok || !response.headers.get('Content-Type')?.startsWith('text/html')) return
      const copy = response.clone()
      if (!(await copy.clone().text()).includes('<meta name="mm-build" content="' + BUILD + '">')) return
      await (await caches.open(SHELL_CACHE)).put(e.request, copy)
    }).catch(() => {}))
    e.respondWith(page.catch(async () => {
      const cache = await caches.open(SHELL_CACHE)
      return await cache.match(e.request) || await cache.match('/learn') || Response.error()
    }))
    return
  }

  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)))
})
