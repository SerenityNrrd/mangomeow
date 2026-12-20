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
  const listing = JSON.parse(gradeCatalog(data, (name, bytes) => files.set(name, bytes)))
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
