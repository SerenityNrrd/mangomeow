// Keeps MangoMeow on the phone so it opens and runs with no signal and no data.
// - The app shell (pages, scripts, styles, font) is saved on install, and again when a family downloads a weekly pack.
// - Pages: network first, falling back to the saved copy. Built files: saved copy first (their names change each release).
// - Pack media (/packs/...) live in their own cache, which updates never clear.
// - API calls are never cached: answers wait in the app's own queue instead.
const SHELL_CACHE = 'mangomeow-shell-v20'
const PACK_CACHE = 'mangomeow-packs'
const PAGES = [
  '/', '/games/mango-links', '/games/word-trails', '/games/mango-pairs', '/games/mango-pop', '/learn', '/teacher', '/assets/mango-ce12678e.svg', '/favicon.svg?v=3', '/manifest.webmanifest',
  '/type/baloo-800.woff2', '/type/caveat-700.woff2',
]

/** Saves the pages plus every script, stylesheet and font they use. */
async function cacheShell() {
  const cache = await caches.open(SHELL_CACHE)
  await cache.addAll(PAGES)
  const html = await (await fetch('/', { cache: 'no-cache' })).text()
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(m => m[1])
  for (const css of assets.filter(a => a.endsWith('.css'))) {
    const text = await (await fetch(css)).text()
    for (const m of text.matchAll(/url\((\/assets\/[^)]+\.woff2)\)/g)) assets.push(m[1])
  }
  await cache.addAll([...new Set(assets)])
}

self.addEventListener('install', e => {
  e.waitUntil(cacheShell().then(() => self.skipWaiting()))
})

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== SHELL_CACHE && k !== PACK_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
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
  if (range && (url.pathname.startsWith('/packs/media/') || url.pathname.startsWith('/audio/helpers/')) && url.pathname.endsWith('.mp3')) {
    e.respondWith(caches.match(e.request).then(hit => hit ? cachedAudio(hit, range) : fetch(e.request)))
    return
  }

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(res => { const copy = res.clone(); caches.open(SHELL_CACHE).then(c => c.put(e.request, copy)); return res })
        .catch(() => caches.match(e.request).then(r => r || caches.match('/learn'))),
    )
    return
  }

  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok && url.pathname.startsWith('/assets/')) { const copy = res.clone(); caches.open(SHELL_CACHE).then(c => c.put(e.request, copy)) }
      return res
    })),
  )
})
