import { Hono } from 'hono'
import { zipSync } from 'fflate'
import { packetFilename, packetQuery, packetRoute, readPacket, type PacketFile, type Packet } from '../src/lib/month-packet.js'
import type { Lang } from '../src/lib/voice.js'

// Use the same layout as browser printing. Chromium sees only this build's
// files at a synthetic origin, never a live class, cookies or user-supplied URL.
const origin = 'https://worksheets.invalid'
const asset = /^\/(?:assets\/[\w.-]+\.(?:js|css|woff2)|type\/[\w.-]+\.woff2|packs\/[\w-]+\.json|packs\/media\/pics\/(?:math|read)\/[\w.-]+\.svg)$/
async function pdf(packet: Packet, lang: Lang, view: PacketFile) {
  const { chromium } = await import('playwright-core')
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined, timeout: 12000,
    env: { PATH: process.env.PATH, HOME: process.env.HOME, LANG: 'en_US.UTF-8' },
  })
  // A stalled print must release the queue, including while Chrome is writing the PDF.
  const deadline = setTimeout(() => { void browser.close().catch(() => {}) }, 40000)
  try {
    const page = await browser.newPage({ serviceWorkers: 'block', locale: 'en-PH' })
    page.setDefaultTimeout(18000)
    await page.emulateMedia({ media: 'print' })
    await page.addInitScript(language => localStorage.setItem('mm.language', language), lang)
    const preview = packetRoute(view)
    await page.route('**/*', async route => {
      const url = new URL(route.request().url())
      const path = url.pathname
      if (url.origin !== origin || !(path === preview || asset.test(path))) return route.abort()
      await route.fulfill({ path: path === preview ? './dist/index.html' : './dist' + path })
        .catch(() => route.abort())
    })
    await page.goto(origin + preview + '?' + packetQuery(packet) + '&view=' + view)
    const status = await page.locator('[data-packet]:not([data-packet="loading"])').getAttribute('data-packet')
    if (status !== 'ready') throw Error('Missing worksheet content')
    return await page.pdf({ format: packet.size, preferCSSPageSize: true, printBackground: true, tagged: true })
  } finally {
    clearTimeout(deadline)
    await browser.close()
  }
}

// Generate at most one PDF at once. Share in-flight requests across teachers,
// and keep a small, bounded cache for repeat downloads of the same edition.
export function monthlyDownloads(render = pdf) {
  const api = new Hono()
  const pending = new Map<string, Promise<Buffer>>()
  const cache = new Map<string, Buffer>()
  const budget = 24 * 1024 * 1024
  let bytes = 0
  let tail = Promise.resolve()
  const get = (packet: Packet, lang: Lang, view: PacketFile) => {
    const id = packetQuery(packet) + lang + view
    const hit = cache.get(id) ?? pending.get(id)
    if (hit) return hit
    if (pending.size >= 4) return null
    const task = tail.then(() => render(packet, lang, view)).then(data => {
      if (data.length <= budget) {
        for (const [key, file] of cache) {
          if (bytes + data.length <= budget) break
          bytes -= file.length
          cache.delete(key)
        }
        bytes += data.length
        cache.set(id, data)
      }
      return data
    }).finally(() => pending.delete(id))
    pending.set(id, task)
    tail = task.then(() => {}, () => {})
    return task
  }

  api.get('/worksheets/month', async c => {
    const q = new URL(c.req.url).searchParams
    const packet = readPacket(q)
    const lang = q.get('lang')
    const view = q.get('view')
    if (c.req.method !== 'GET' || !packet || (lang !== 'en' && lang !== 'fil') ||
        (view !== 'paper' && view !== 'key' && view !== 'both' && view !== 'plans' && view !== 'all')) return c.text('Invalid monthly packet', 400)
    try {
      const files: Record<string, Uint8Array> = {}
      const copies: PacketFile[] = view === 'all' ? ['plans', 'paper', 'key'] : view === 'both' ? ['paper', 'key'] : [view]
      for (const copy of copies) {
        const file = get(packet, lang, copy)
        if (!file) return c.text('Please try again shortly', 503, { 'Retry-After': '10' })
        files[packetFilename(packet, lang, copy)] = await file
      }
      const body = copies.length > 1 ? zipSync(files, { level: 0 }) : Object.values(files)[0]
      return c.body(new Uint8Array(body), 200, {
        'Content-Type': copies.length > 1 ? 'application/zip' : 'application/pdf',
        'Content-Disposition': 'attachment; filename="' + packetFilename(packet, lang, view) + '"',
        'Cache-Control': 'private, no-store',
      })
    } catch (error) {
      console.error('Monthly PDF generation failed', error instanceof Error ? error.message : 'unknown error')
      return c.text('Could not prepare the packet. Use the printable preview.', 503)
    }
  })
  return api
}
