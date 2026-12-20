import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { stream } from 'hono/streaming'
import type { LessonFile } from '../scripts/grades.js'

// A phone asks for an ordered subset of one published manifest. It sends
// file numbers only, never learner data, filenames, URLs or progress.
export function lessonDownloads(root: string) {
  const app = new Hono()
  return app.post('/changes/:grade/:revision', bodyLimit({ maxSize: 64 * 1024 }), async c => {
    const { grade, revision } = c.req.param()
    c.header('Cache-Control', 'no-store, no-transform')
    if (!/^(prek[12]|k|g[1-9]|g1[0-2])$/.test(grade) || !/^[a-f0-9]{64}$/.test(revision)) return c.notFound()
    const request: unknown = await c.req.json().catch(() => null)
    if (!Array.isArray(request) || !request.length || request.length > 10000) return c.body(null, 400)
    const folder = join(root, 'downloads/grades')
    const index = await readFile(join(folder, grade + '-' + revision + '.json'), 'utf8').catch(() => null)
    if (!index) return c.body(null, 409)
    const { files }: { files: LessonFile[] } = JSON.parse(index)
    const paths: string[] = []
    let last = -1, length = 0
    for (const i of request) {
      if (!Number.isInteger(i) || i <= last || i >= files.length) return c.body(null, 400)
      last = i
      const { path, bytes, sha256 } = files[i]
      if (/^units\/[a-z0-9-]+\.json$/.test(path)) {
        paths.push(join(folder, path.slice(0, -5) + '-' + sha256 + '.json'))
      } else if (/^(packs\/media|audio\/helpers)\/(?:[a-z0-9-]+\/)+[a-z0-9-]+\.(mp3|svg)$/.test(path)) {
        paths.push(join(root, path))
      } else return c.body(null, 500)
      length += bytes
    }
    // The verified manifest supplies each boundary and digest. Write in order
    // with backpressure so a large download only holds one file at a time.
    c.header('Content-Type', 'application/octet-stream')
    c.header('Content-Length', String(length))
    return stream(c, async out => {
      for (const path of paths) {
        if (out.aborted) break
        await out.write(await readFile(path))
      }
    })
  })
}
