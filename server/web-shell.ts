import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import type { Hono } from 'hono'
import { serveStatic } from '@hono/node-server/serve-static'

// An old or temporarily missing chunk must never go through the SPA fallback.
// Give each build a fresh worker URL even behind a proxy that caches .js files.
export function installWebShell(app: Hono, root: string) {
  const page = readFileSync(root + '/index.html', 'utf8')
  const worker = readFileSync(root + '/sw.js', 'utf8')
  const version = createHash('sha256').update(page).update(worker).digest('hex').slice(0, 16)
  const html = page.replace('<head>', '<head>\n  <meta name="mm-build" content="' + version + '">')
  const chunks = readdirSync(root + '/assets').filter(name => name.endsWith('.js')).map(name => '/assets/' + name)
  const script = worker.replace('__MM_BUILD__', version).replace('[/* __MM_CHUNKS__ */]', () => JSON.stringify(chunks))
  const noStore = { 'Cache-Control': 'no-store, no-transform', 'Cloudflare-CDN-Cache-Control': 'no-store' }

  app.get('/assets/*', async (c, next) => {
    await next()
    if (c.res.ok) c.header('Cache-Control', 'public, max-age=31536000, immutable')
  }, serveStatic({ root }), c => c.text('Asset unavailable', 404, noStore))

  app.get('/sw.js', c => c.body(script, 200, {
    ...noStore, 'Content-Type': 'text/javascript; charset=utf-8',
  }))
  app.get('/index.html', c => c.html(html))
  return html
}
