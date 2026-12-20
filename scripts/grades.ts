import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { zipSync } from 'fflate'
import { catalog } from './catalog.js'
import { SKILLS, type Skill } from '../src/lib/skills.js'
import { filSkills } from '../src/lib/skill-copy.js'

const digest = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex')
type Emit = (name: string, bytes: Uint8Array) => void
export type LessonFile = { path: string; bytes: number; sha256: string }
type Pack = { id: string; title: string; grade: string | number; week: number; skills: string[]; lessons: Record<string, object>; assets: string[] }

// One file per unit, even when several units share a weekly pack. The manifest
// carries order and bilingual labels so an installed app can discover new IDs.
export function lessonManifest(id: string, packs: Pack[], media: Record<string, Uint8Array>, skills: Skill[], emit?: Emit) {
  const files: LessonFile[] = Object.entries(media).map(([path, bytes]) => ({ path, bytes: bytes.length, sha256: digest(bytes) }))
  const units = skills.filter(s => s.stage === id && s.lesson && s.pack)
  const seen = new Set<string>()
  for (const pack of packs) {
    for (const key of pack.skills) {
      if (seen.has(key) || !pack.lessons[key] || !units.some(u => u.id === key && u.pack === pack.id)) throw Error('Invalid unit ' + key)
      seen.add(key)
      const source = Buffer.from(JSON.stringify(pack.lessons[key]))
      const sha256 = digest(source)
      files.push({ path: 'units/' + key + '.json', bytes: source.length, sha256 })
      emit?.('units/' + key + '-' + sha256 + '.json', source)
    }
  }
  if (seen.size !== units.length || files.length > 10000) throw Error('Invalid grade ' + id)
  const manifest = {
    format: 2, id, skills: units.map(s => ({ ...s, fil: filSkills[s.id] })),
    packs: packs.map(({ lessons, assets, ...info }) => info), files,
  }
  const source = Buffer.from(JSON.stringify(manifest))
  const sha256 = digest(source)
  const bytes = files.reduce((n, f) => n + f.bytes, 0)
  if (source.length > 2097152 || bytes > 256 * 1024 * 1024) throw Error('Grade exceeds download limits: ' + id)
  emit?.(id + '-' + sha256 + '.json', source)
  return { sha256, bytes, engines: [...new Set(units.map(s => s.lesson))] }
}

// Publish the 1.3 archives alongside the new file index for installed phones.
export function gradeCatalog(data: ReturnType<typeof catalog>, emit?: Emit) {
  const updates: (ReturnType<typeof lessonManifest> & { id: string; weeks: number[]; count: number; legacy: string })[] = []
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
    const lessons: Pack[] = rows.map(row => {
      const [name, ...media] = row.paths
      for (const path of media) files[path.slice(1)] ??= readFileSync('.' + path)
      return JSON.parse(readFileSync('.' + name, 'utf8'))
    })
    const revision = lessonManifest(id, lessons, files, SKILLS, emit)
    files['lessons.json'] = Buffer.from(JSON.stringify(lessons))
    // A fixed local DOS timestamp makes APK and server builds reproducible.
    const archive = zipSync(files, { level: 6, mtime: new Date(2025, 0, 1) })
    const sha256 = digest(archive)
    emit?.(id + '-' + sha256.slice(0, 20) + '.zip', archive)
    const count = lessons.reduce((n, p) => n + p.skills.length, 0)
    updates.push({ id, weeks, count, ...revision, legacy: sha256 })
    return { id, weeks, count, bytes: archive.byteLength, sha256 }
  })
  return {
    legacy: JSON.stringify({ format: 1, grades }),
    lessons: JSON.stringify({ format: 2, grades: updates }),
  }
}
