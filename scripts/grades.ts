import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { zipSync } from 'fflate'
import { catalog } from './catalog.js'

// The website publishes one data-only archive per grade. Android receives the
// same tiny index at build time. Media stays out of the installer.
export function gradeCatalog(data: ReturnType<typeof catalog>, emit?: (name: string, bytes: Uint8Array) => void) {
  const helpers: Record<string, Uint8Array> = {}
  for (const lang of ['en', 'fil']) {
    const dir = 'audio/helpers/' + lang + '/'
    for (const name of readdirSync('public/' + dir).sort()) {
      if (name.endsWith('.mp3')) helpers[dir + name] = readFileSync('public/' + dir + name)
    }
  }
  const grades = [...new Set(data.packs.map(p => p.grade))].map(grade => {
    const id = /^\d+$/.test(grade) ? 'g' + grade : grade
    const rows = data.packs.filter(p => p.grade === grade)
    const weeks = [...new Set(rows.map(p => p.week))].sort((a, b) => a - b)
    const files = { ...helpers }
    const lessons = rows.map(row => {
      const [name, ...media] = row.paths
      for (const path of media) files[path.slice(1)] ??= readFileSync('.' + path)
      return JSON.parse(readFileSync('.' + name, 'utf8'))
    })
    files['lessons.json'] = Buffer.from(JSON.stringify(lessons))
    // A fixed local DOS timestamp makes APK and server builds reproducible.
    const archive = zipSync(files, { level: 6, mtime: new Date(2025, 0, 1) })
    const sha256 = createHash('sha256').update(archive).digest('hex')
    emit?.(id + '-' + sha256.slice(0, 20) + '.zip', archive)
    return { id, weeks, count: lessons.reduce((n, p) => n + p.skills.length, 0), bytes: archive.byteLength, sha256 }
  })
  return JSON.stringify({ format: 1, grades })
}
