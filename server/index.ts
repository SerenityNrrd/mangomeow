import { Hono } from 'hono'
import { compress } from 'hono/compress'
import { secureHeaders } from 'hono/secure-headers'
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { createHash } from 'node:crypto'
import { lessonDownloads } from './lesson-downloads.js'
import { installWebShell } from './web-shell.js'
import { publishContent } from './content.js'
import { openDb, openPostgres } from './db.js'
import { cleanup, createApi, loadPacks } from './app.js'
import { apkName, previewApkName } from '../src/games/mango-links/download.js'
import { monthlyDownloads } from './month-packet.js'
import { createMailer } from './mail.js'
import { lockdown } from './bots.js'
import { guide, publicHtml, sitemap } from './discovery.js'
import { discoveryEnabled, indexRobots, previewRobots, publicPage } from '../src/lib/share.js'

const port = Number(process.env.PORT ?? 3000)
const dbFile = process.env.DATABASE_PATH ?? './data/mangomeow.db'
if (process.env.REQUIRE_POSTGRES === '1' && !process.env.DATABASE_URL) throw Error('Missing runtime DATABASE_URL')
const db = process.env.DATABASE_URL ? await openPostgres(process.env.DATABASE_URL, process.env.REQUIRE_POSTGRES !== '1') : openDb(dbFile)
const app = new Hono()
if (process.env.MM_CONTENT_ROOT) publishContent('./bundle', './dist', process.env.MM_CONTENT_ROOT)

// Delete data past its retention period now and once a day.
await cleanup(db)
setInterval(() => void cleanup(db).catch(() => console.error("Retention cleanup failed")), 24 * 3600 * 1000).unref()

// Keep the HTML exactly as served, including at / and /index.html. Cloudflare
// otherwise injects an analytics script that our privacy policy and CSP exclude.
// Set this after Hono has compressed the response.
app.use('*', async (c, next) => {
  await next()
  if (c.res.headers.get('Content-Type')?.startsWith('text/html')) {
    c.header('Cache-Control', 'no-cache, no-transform')
  }
})

// Text (pages, scripts, styles, packs, API answers) is sent gzipped: about a third of the size on mobile data.
// Audio and fonts are already compressed and pass through as they are.
app.use('*', compress())

// Allow previews only on public routes. See bots.ts for the discovery policy.
app.use('*', lockdown())

// Protect the early appearance and startup recovery scripts by their exact hashes.
const web = new Hono()
const indexHtml = installWebShell(web, './dist')
const inlineScripts = [...indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)

// No third-party scripts, fonts, trackers or frames: the browser is told to load only from this site.
// (No request logging here either: the server keeps no IP addresses.)
app.use('*', secureHeaders({
  contentSecurityPolicy: {
    defaultSrc: ["'self'"], scriptSrc: ["'self'", ...inlineScripts], imgSrc: ["'self'", 'data:'], styleSrc: ["'self'", "'unsafe-inline'"],
    mediaSrc: ["'self'", 'data:'], fontSrc: ["'self'"], connectSrc: ["'self'"], frameAncestors: ["'none'"], objectSrc: ["'none'"], baseUri: ["'self'"],
  },
  referrerPolicy: 'no-referrer',
  // The microphone is for this site only, and only for voice answers a grown-up has turned on (src/lib/listen.ts).
  permissionsPolicy: { camera: [], microphone: ['self'], geolocation: [] },
}))

app.route('/', web)

const packsDir = './dist/packs'
const send = createMailer()
if (!send) console.log('Email is off (set SMTP_URL and MAIL_FROM to turn on parent email recovery).')
app.route('/api', monthlyDownloads())
app.route('/api', createApi(db, loadPacks(packsDir), { send, publicUrl: process.env.PUBLIC_URL }))

// An app can keep playing its last verified catalog while checking for new games.
app.get('/downloads/games/catalog.json', async (c, next) => {
  await next()
  c.header('Cache-Control', 'no-store, no-transform')
}, serveStatic({ root: './dist' }), c => c.notFound())

// Stream only the requested changed files. The small index is revalidated on every check.
app.route('/downloads/grades', lessonDownloads('./dist'))
app.get('/downloads/grades/*', async (c, next) => {
  await next()
  c.header('Cache-Control', c.res.ok && c.req.path.endsWith('.zip')
    ? 'public, max-age=31536000, immutable, no-transform' : 'no-store, no-transform')
}, serveStatic({ root: './dist' }), c => c.notFound())

// The bundled offline recordings put this APK above GitHub's single-file Git limit.
app.get('/downloads/' + previewApkName, c => c.redirect(
  'https://github.com/SerenityNrrd/mangomeow/releases/download/android-1.19/' + previewApkName, 302))

// Serve the actual package, including range requests from Android's download manager.
// Never fall through to index.html if the package is missing.
for (const name of [apkName, 'MangoMeow-1.18-preview.apk', 'MangoMeow-1.17-preview.apk', 'MangoMeow-1.16-preview.apk', 'MangoMeow-1.15-preview.apk', 'MangoMeow-1.14-preview.apk', 'MangoMeow-1.13-preview.apk', 'MangoMeow-1.12-preview.apk', 'MangoMeow-1.11-preview.apk', 'MangoMeow-1.7-test.apk', 'MangoMeow-1.6-test.apk', 'MangoMeow-1.5-test.apk', 'MangoMeow-1.4-test.apk', 'MangoMeow-1.3-test.apk', 'MangoMeow-Games-1.2-test.apk', 'MangoMeow-Games-1.1.1-test.apk', 'MangoMeow-Games-1.1-test.apk', 'Mango-Links-1.0-test.apk']) {
  app.get('/downloads/' + name, async (c, next) => {
    await next()
    if (!c.res.ok) return
    c.header('Content-Type', 'application/vnd.android.package-archive')
    c.header('Content-Disposition', 'attachment; filename="' + name + '"')
    c.header('Cache-Control', 'no-store, no-transform')
  }, serveStatic({ root: './dist' }), c => c.notFound())
}

if (discoveryEnabled) {
  app.get('/sitemap.xml', c => c.body(sitemap, 200, { 'Content-Type': 'application/xml; charset=utf-8' }))
  app.get('/llms.txt', c => c.text(guide))
}
app.get('/sitemap.xml', c => c.notFound())
app.get('/llms.txt', c => c.notFound())

// Render before static file handling, which also serves index.html at /.
app.get('*', async (c, next) => {
  const page = publicPage(new URL(c.req.url))
  if (page) return c.html(publicHtml(indexHtml, page, discoveryEnabled ? indexRobots : previewRobots))
  await next()
})
app.use('/*', serveStatic({ root: './dist' }))

// Every other path is a page of the single-page app.
app.get('*', c => c.html(indexHtml))

serve({ fetch: app.fetch, port }, info => console.log(`MangoMeow on http://localhost:${info.port} (db: ${process.env.DATABASE_URL ? 'PostgreSQL' : dbFile})`))
