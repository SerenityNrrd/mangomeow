import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runInNewContext } from 'node:vm'
import { Hono } from 'hono'
import { installWebShell } from './web-shell.js'

test('Missing build files never serve the HTML fallback or get an immutable cache lifetime', async t => {
  const root = mkdtempSync(join(tmpdir(), 'mm-web-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, 'assets'))
  writeFileSync(join(root, 'assets', 'index-test.js'), 'export {}')
  writeFileSync(join(root, 'index.html'), '<head></head><body>page</body>')
  writeFileSync(join(root, 'sw.js'), readFileSync('public/sw.js'))
  const app = new Hono()
  const html = installWebShell(app, root)
  app.get('*', c => c.html(html))

  for (const path of ['/assets/index-missing.js', '/assets/old.css?v=1']) {
    const res = await app.request(path)
    assert.equal(res.status, 404)
    assert.match(res.headers.get('cache-control')!, /no-store/)
    assert.doesNotMatch(res.headers.get('content-type')!, /html/)
  }
  const script = await app.request('/assets/index-test.js')
  assert.equal(script.status, 200)
  assert.match(script.headers.get('content-type')!, /javascript/)
  assert.match(script.headers.get('cache-control')!, /immutable/)
  assert.equal(await (await app.request('/games/mango-pop')).text(), html)
  const worker = await app.request('/sw.js?v=test')
  assert.match(worker.headers.get('cache-control')!, /no-store/)
  const version = html.match(/name="mm-build" content="([a-f0-9]+)"/)![1]
  const text = await worker.text()
  assert.ok(text.includes(version))
  assert.doesNotMatch(text, /__MM_/)
  writeFileSync(join(root, 'index.html'), '<head></head><body>new build</body>')
  assert.ok(!installWebShell(new Hono(), root).includes(version))
})

test('Game assets self-repair after a bad HTML cache entry and never save an HTML retry', async () => {
  const origin = 'https://example.test'
  const path = '/assets/game-123.js'
  const request = new Request(origin + path)
  const html = () => new Response('<html></html>', { headers: { 'Content-Type': 'text/html' } })
  let hit: Response | undefined = html()
  const cache = {
    match: async () => hit,
    delete: async () => { hit = undefined },
    put: async (_req: Request, response: Response) => { hit = response },
  }
  let available = true
  const requests: string[] = []
  let handler: (event: { request: Request; respondWith: (response: Promise<Response>) => void }) => void
  runInNewContext(readFileSync('public/sw.js', 'utf8'), {
    self: { addEventListener(type: string, fn: typeof handler) { if (type === 'fetch') handler = fn } },
    URL, Request, Response, location: { origin }, caches: { open: async () => cache },
    fetch: async (req: Request | URL) => {
      const url = req instanceof URL ? req.href : req.url
      requests.push(url)
      if (!available || !url.includes('mm-retry=')) return html()
      return new Response('export {}', { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } })
    },
  })
  const load = () => new Promise<Response>(resolve => handler({ request, respondWith: resolve }))
  assert.equal(await (await load()).text(), 'export {}')
  assert.match(hit?.headers.get('Content-Type') ?? '', /javascript/)
  assert.equal((await load()).status, 200)
  assert.equal(requests.length, 2)
  available = false
  hit = undefined
  assert.equal((await load()).ok, false)
  assert.equal(hit, undefined)
  assert.equal(requests.length, 4)
})
