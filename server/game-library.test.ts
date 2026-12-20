import test from 'node:test'
import assert from 'node:assert/strict'
import { unzipSync, strFromU8, gunzipSync } from 'fflate'
import { readFileSync } from 'node:fs'
import { createHash, createPublicKey, verify } from 'node:crypto'
import { apkPath } from '../src/games/mango-links/download.js'
import { words } from '../src/games/word-trails/words.js'

type Listing = {
  id: string; added: number; title: string; en: string; fil: string
  versions: { bytes: number; sha256: string }[]
}
type Catalog = { revision: number; format: number; games: Listing[] }

const root = 'assets/mango-links/'
const files = unzipSync(readFileSync('.' + apkPath), { filter: f => f.name.startsWith(root) })
const key = createPublicKey({ key: Buffer.from(files[root + 'games-public.der']), type: 'spki', format: 'der' })
function verified(bytes: Uint8Array): Catalog {
  assert.ok(bytes.length <= 256 * 1024)
  const { payload, signature } = JSON.parse(strFromU8(bytes))
  const data = Buffer.from(payload, 'base64')
  assert.ok(verify('sha256', data, key, Buffer.from(signature,'base64')), 'Catalog signature must match the shipping APK')
  const catalog = JSON.parse(data.toString('utf8'))
  assert.equal(catalog.format, 1)
  return catalog
}
const local = verified(files[root + 'games.json'])
const online = verified(readFileSync('downloads/games/catalog.json'))

test('A website catalog can add games to the installed Android library without replacing its fallback', () => {
  assert.ok(online.revision >= local.revision)
  if (online.revision === local.revision) assert.deepEqual(online, local)
  assert.equal(new Set(online.games.map(g => g.id)).size, online.games.length)
  for (const previous of local.games) {
    const listing = online.games.find(g => g.id === previous.id)
    assert.ok(listing)
    for (const v of previous.versions) assert.ok(listing.versions.some(next => next.sha256 === v.sha256))
  }
})

test('The Android base ships the runtime and no optional games or publisher secrets', () => {
  assert.ok(files[root + 'assets/games-v1.js'])
  const grades = JSON.parse(strFromU8(files[root + 'grades.json']))
  assert.equal(grades.format, 2)
  for (const entry of grades.grades) {
    assert.match(entry.sha256, /^[a-f0-9]{64}$/)
    assert.ok(entry.engines.length && entry.count && entry.bytes)
  }
  assert.deepEqual(new Set(grades.grades.map((g: { id: string }) => g.id)),
    new Set(['prek1', 'prek2', 'k', ...Array.from({ length: 12 }, (_, i) => 'g' + (i + 1))]))
  for (const [name, file] of Object.entries(files)) {
    assert.doesNotMatch(name, /\.(mp3|pack|pem|key|zip)$/)
    assert.ok(!name.includes('/packs/') && !name.endsWith('/lessons.json'))
    if (name.endsWith('.js')) assert.doesNotMatch(strFromU8(file), /mm\.(?:word-trails|mango-pairs|mango-pop)\.v1|data:audio\/mpeg|PRIVATE KEY/)
  }
})

test('Every signed version matches its file and uses modules available on the phone', () => {
  for (const game of online.games) {
    assert.match(game.id, /^[a-z][a-z0-9-]{0,31}$/)
    assert.doesNotMatch(game.id, /^(links|all|learn|grades|catalog|refresh)$/)
    assert.ok(game.en.trim() && game.fil.trim() && game.title.trim())
    assert.ok(game.added > 0 && game.added <= online.revision && game.versions.length)
    for (const version of game.versions) {
      const stem = game.id + '-' + version.sha256.slice(0, 20)
      assert.equal(files[root + 'assets/' + stem + '.js'], undefined)
      const data = readFileSync('downloads/games/' + stem + '.pack')
      assert.ok(data.length <= 16 * 1024 * 1024 && data.length > 0)
      assert.equal(data.length, version.bytes)
      assert.equal(createHash('sha256').update(data).digest('hex'), version.sha256)
      const code = strFromU8(gunzipSync(data))
      for (const [, path] of code.matchAll(/from\s*["'](\.\/[^"']+\.js|\/assets\/[^"']+\.js)["']/g)) {
        assert.ok(files[root + path.replace(/^\.\//,'assets/').replace(/^\//,'')], path)
      }
      if (game.id === 'trails' || game.id === 'pairs') {
        assert.equal(code.split('data:audio/mpeg;base64,').length - 1, words.length * 2)
        // Vite inlines SVGs as URL-encoded XML or base64 depending on the source.
        assert.ok(code.split(/data:image\/svg\+xml(?:;base64)?,/).length - 1 >= words.length)
      }
    }
  }
})
