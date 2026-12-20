import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { lessonManifest, type LessonFile } from '../scripts/grades.js'
import { lessonDownloads } from './lesson-downloads.js'
import type { Skill } from '../src/lib/skills.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { unzipSync, strFromU8 } from 'fflate'
import { gradeCatalog } from '../scripts/grades.js'
import { catalog } from '../scripts/catalog.js'
import { STAGES } from '../src/lib/skills.js'

test('Android archives contain exactly the selected grade, its recordings, pictures and shared helper clips', () => {
  const data = catalog()
  const files = new Map<string, Uint8Array>()
  const listing = JSON.parse(gradeCatalog(data, (name, bytes) => files.set(name, bytes)).legacy)
  assert.equal(listing.grades.length, STAGES.length)
  for (const stage of STAGES) {
    const { id } = stage
    const grade = listing.grades.find((g: { id: string }) => g.id === id)
    const archive = files.get(id + '-' + grade.sha256.slice(0, 20) + '.zip')!
    assert.ok(archive && archive.length === grade.bytes && archive.length < 64 * 1024 * 1024)
    assert.equal(createHash('sha256').update(archive).digest('hex'), grade.sha256)
    const entries = unzipSync(archive)
    const packs = data.packs.filter(p => p.grade === id.replace(/^g/, ''))
    const lessons = packs.map(p => JSON.parse(readFileSync('.' + p.paths[0], 'utf8')))
    assert.ok(packs.length > 0)
    assert.equal(grade.count, lessons.reduce((n, p) => n + p.skills.length, 0))
    assert.deepEqual(JSON.parse(strFromU8(entries['lessons.json'])), lessons)
    const paths = new Set(packs.flatMap(p => p.paths.slice(1)))
    for (const path of paths) {
      const bytes = entries[path.slice(1)]
      assert.ok(bytes, path)
      assert.equal(createHash('sha256').update(bytes).digest('hex'), data.files[path].hash)
    }
    for (const name of Object.keys(entries)) {
      assert.ok(name === 'lessons.json' || paths.has('/' + name) || /^audio\/helpers\/(en|fil)\/[a-z-]+\.mp3$/.test(name))
    }
    assert.ok(entries['audio/helpers/fil/haley-cheer.mp3'] && entries['audio/helpers/en/haley-cheer.mp3'])
  }
})

test('Published file numbers transfer only the changed unit and media even within the same week', async t => {
  const root = mkdtempSync(join(tmpdir(), 'lesson-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const put = (path: string, bytes: Uint8Array) => {
    const file = join(root, path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, bytes)
  }
  const release = (updated: boolean) => {
    const ids = updated ? ['one', 'two', 'three'] : ['one', 'two']
    const units: Skill[] = ids.map(id => ({ id, stage: 'g1', subject: 'read', pack: 'week', lesson: 'listen', title: id, sub: id }))
    const pack = { id: 'week', title: 'Test', grade: '1', week: 1, skills: ids, assets: [],
      lessons: { one: { n: 1 }, two: { n: updated ? 22 : 2 }, three: { n: 3 } } }
    const media = { 'packs/media/en/a.mp3': Buffer.from('saved'), 'packs/media/en/b.mp3': Buffer.from(updated ? 'new' : 'old') }
    for (const [path, bytes] of Object.entries(media)) put(path, bytes)
    const meta = lessonManifest('g1', [pack], media, units, (path, bytes) => put('downloads/grades/' + path, bytes))
    const manifest = readFileSync(join(root, 'downloads/grades/g1-' + meta.sha256 + '.json'))
    assert.equal(createHash('sha256').update(manifest).digest('hex'), meta.sha256)
    const { files, skills } = JSON.parse(manifest.toString()) as { files: LessonFile[]; skills: Skill[] }
    assert.deepEqual(skills, units)
    return { files, revision: meta.sha256 }
  }
  const old = release(false)
  const now = release(true)
  const wanted = now.files.flatMap((f, i) => old.files.some(o => o.path === f.path && o.sha256 === f.sha256) ? [] : [i])
  assert.deepEqual(wanted.map(i => now.files[i].path), ['packs/media/en/b.mp3', 'units/two.json', 'units/three.json'])
  const app = lessonDownloads(root)
  const fetchFiles = (indices: unknown, version = now.revision) => app.request('/changes/g1/' + version,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(indices) })
  const res = await fetchFiles(wanted)
  assert.equal(res.status, 200)
  assert.equal(await res.text(), 'new{"n":22}{"n":3}')
  for (const indices of [[0, 0], [1, 0], [-1], [50], ['../secret'], [1.5], []]) assert.equal((await fetchFiles(indices)).status, 400)
  assert.equal((await fetchFiles([0], '0'.repeat(64))).status, 409)
})

test('A new unit from the grade index joins the lesson path and can earn test credit without a new APK', async () => {
  const { activateGrade } = await import('../src/lib/grade-lessons.js')
  const { skillById, SKILLS } = await import('../src/lib/skills.js')
  const { mergeTests } = await import('../src/lib/progression.js')
  const { filSkills } = await import('../src/lib/skill-copy.js')
  const added = 'g1-extra-reading'
  const pack = { id: 'new-week', skills: [added], lessons: { [added]: { words: ['cat'] } } }
  assert.equal(skillById(added), undefined)
  const newUnit = { id: added, pack: pack.id, lesson: 'listen', title: 'Listen', sub: 'Words', subject: 'read', stage: 'g1' } as const
  const old = SKILLS.find(s => s.stage === 'g2')
  activateGrade('g1', [pack], [{ ...newUnit, fil: ['Makinig', 'Mga salita'] }])
  assert.equal(skillById(added)?.lesson, 'listen')
  assert.equal(filSkills[added][0], 'Makinig')
  assert.ok(old && SKILLS.includes(old))
  assert.throws(() => activateGrade('g1', [], [newUnit]))
  assert.equal(skillById(added)?.pack, pack.id)
  assert.deepEqual(mergeTests({ [added]: ['12345678', '87654321'] })[added], ['12345678', '87654321'])
})
