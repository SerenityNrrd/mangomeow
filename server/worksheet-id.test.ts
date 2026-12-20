import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SKILLS } from '../src/lib/skills.js'
import { createEdition, defaultLayout, editionQuery, readBatch, readEdition, type Settings } from '../src/lib/worksheet-id.js'
import { monthlyDownloads } from './month-packet.js'

const settings: Settings = { skill: SKILLS[0], kind: 'practice', layout: 'inline', difficulty: 'challenge', lang: 'fil' }

test('printed IDs uniquely identify every unit and restore the original settings', () => {
  for (const skill of SKILLS) {
    for (const kind of ['practice', 'test'] as const) {
      const entry = createEdition({ ...settings, skill, kind, layout: defaultLayout(skill) })
      assert.deepEqual(readEdition(entry.code.toLowerCase()), entry)
      assert.equal(readEdition(entry.code.slice(0, -1) + (entry.code.endsWith('0') ? '1' : '0')), null)
    }
  }
})

test('only distinct IDs for a single lesson and format can share a packet', () => {
  const codes = Array.from({ length: 30 }, () => createEdition(settings).code)
  for (const n of [1,5,30]) assert.equal(readBatch(codes.slice(0,n).join(','))?.length, n)
  for (const n of [0,2,6,29]) assert.equal(readBatch(codes.slice(0,n).join(',')), null)
  for (const bad of [codes[0], '5461', 'not-an-id', createEdition({...settings, lang: 'en'}).code,
    createEdition({...settings, skill: SKILLS[1]}).code, createEdition({...settings, kind: 'test'}).code]) {
    assert.equal(readBatch([...codes.slice(0,4), bad].join(',')), null)
  }
})

test('version PDFs keep the same IDs, have separate cache entries, and reject invalid requests before rendering', async () => {
  let calls = 0
  const batch = Array.from({ length: 5 }, () => createEdition(settings))
  const app = monthlyDownloads(undefined, async (path, query, lang, size) => {
    calls++
    assert.equal(path, '/worksheet')
    assert.equal(lang, 'fil')
    assert.equal(size, 'A4')
    return Buffer.from(query)
  })
  const get = (query: string) => app.request('/worksheets/versions?' + query)
  const paper = editionQuery(batch, 'paper')
  for (const invalid of [paper.replace('paper','all'), paper.replace('unit=', 'unit=x'), paper.replace('W1-', 'XX-')]) {
    assert.equal((await get(invalid)).status, 400)
  }
  assert.equal(calls, 0)
  for (const view of ['paper','key','paper'] as const) {
    const query = editionQuery(batch, view)
    const res = await get(query + '&ignore=untrusted')
    assert.equal(res.headers.get('content-type'), 'application/pdf')
    assert.equal(await res.text(), query)
  }
  assert.equal(calls, 2)
})
