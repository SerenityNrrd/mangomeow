import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { readFileSync } from 'node:fs'
import { openDb } from './db.js'
import { createApi, loadPacks } from './app.js'

const port = Number(process.env.PORT ?? 3000)
const dbFile = process.env.DATABASE_PATH ?? './data/mangomeow.db'
const db = openDb(dbFile)
const app = new Hono()

const packsDir = './dist/packs'
app.route('/api', createApi(db, loadPacks(packsDir)))

// Hashed build files never change, so phones keep them for a year and never re-download.
app.use('/assets/*', async (c, next) => {
  await next()
  c.header('Cache-Control', 'public, max-age=31536000, immutable')
})
// The service worker must be re-checked each visit so new releases reach phones.
app.use('/sw.js', async (c, next) => {
  await next()
  c.header('Cache-Control', 'no-cache')
})
app.use('/*', serveStatic({ root: './dist' }))

// Every other path is a page of the single-page app.
const indexHtml = readFileSync('./dist/index.html', 'utf8')
app.get('*', c => {
  c.header('Cache-Control', 'no-cache')
  return c.html(indexHtml)
})

serve({ fetch: app.fetch, port }, info => console.log(`MangoMeow on http://localhost:${info.port} (db: ${dbFile})`))
