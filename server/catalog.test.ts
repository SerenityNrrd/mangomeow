import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPublicKey, verify } from 'node:crypto'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { catalog, signedCatalog, sizes, YEAR_LIMIT } from '../scripts/catalog.js'

test('quarter boundaries, explicit overrides and strict media paths', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mm-packs-'))
  const add = (week: number, quarter?: number, assets: string[] = []) => {
    const id = 'test-' + week
    writeFileSync(join(dir, id + '.json'), JSON.stringify({ id, grade: 1, week, quarter, assets }))
  }
  try {
    for (const n of [1, 9, 10, 18, 19, 27, 28, 36]) add(n)
    add(37, 4)
    const rows = sizes(catalog(dir))
    assert.deepEqual(rows.map(r => r.weeks.length), [9, 2, 2, 2, 3])
    add(38)
    assert.throws(() => catalog(dir))
    add(38, 4, ['/packs/media/en/../../private.mp3'])
    assert.throws(() => catalog(dir), /Invalid media/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('one shared asset counts once for a grade and a gigabyte fails the build', () => {
  const data = { files: { a: { hash: 'x', size: YEAR_LIMIT - 1 }, b: { hash: 'x', size: YEAR_LIMIT - 1 } },
    packs: [{ grade: '2', week: 1, quarter: 1, paths: ['a'] }, { grade: '2', week: 10, quarter: 2, paths: ['b'] }] }
  assert.equal(sizes(data)[0].bytes, YEAR_LIMIT - 1)
  assert.equal(sizes(data)[0].reused, YEAR_LIMIT - 1)
  data.files.b = { hash: 'y', size: 1 }
  assert.throws(() => sizes(data), /1 GB/)
})

test('all live grades have local assets, stay under budget and produce verifiable release metadata', () => {
  const data = catalog()
  assert.equal(sizes(data).filter(r => !r.quarter).length, 15)
  const signed = signedCatalog(data)
  const key = createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: signed.publicKey }, format: 'jwk' })
  const payload = Buffer.from(signed.payload, 'base64')
  const signature = Buffer.from(signed.signature, 'base64')
  assert.ok(verify(null, payload, key, signature))
  payload[5] ^= 1
  assert.ok(!verify(null, payload, key, signature))
})
