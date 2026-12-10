import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openDb } from './db.js'
import { cleanup, createApi, loadPacks, RETENTION_MS } from './app.js'
import { decodeAnswers, encodeAnswers } from '../src/lib/wire.js'

const json = (body: unknown, method = 'POST') => ({ method, body: JSON.stringify(body), headers: { 'content-type': 'application/json' } })
const ID = 'a1b2c3d4e5f6a1b2c3d4e5f6'

async function classWithAna() {
  const db = openDb(':memory:')
  const api = createApi(db)
  const made = await (await api.request('/classes', json({ name: 'Grade 1 Sampaguita' }))).json()
  const answers = Array.from({ length: 10 }, (_, i) => ({ skill: 'add10', ok: i !== 0, at: 1_765_400_000_000 + i * 7000 }))
  const res = await api.request('/sync', json({ id: ID, n: 'Ana', c: made.code.toLowerCase(), k: 1_765_400_000, a: encodeAnswers(answers) }))
  assert.equal(res.status, 200)
  return { db, api, made }
}

test('compact answer format round-trips and is small', () => {
  const answers = [
    { skill: 'add10', ok: true, at: 1_765_400_000_000 }, { skill: 'add10', ok: false, at: 1_765_400_012_000 },
    { skill: 'cvc-a', ok: true, at: 1_765_400_030_000 },
  ]
  const text = encodeAnswers(answers)
  assert.equal(text, 'add10@1765400000:y0n12;cvc-a@1765400030:y0')
  assert.deepEqual(decodeAnswers(text), answers)
  assert.equal(decodeAnswers('add10@1:y0'), null)
  assert.equal(decodeAnswers('<script>'), null)
})

test('class flow: teacher sees mastery from nicknames only', async () => {
  const { api, made } = await classWithAna()
  assert.equal((await api.request(`/classes/${made.code}`, { headers: { 'x-teacher-key': 'wrong' } })).status, 404)
  const grid = await (await api.request(`/classes/${made.code}`, { headers: { 'x-teacher-key': made.teacherKey } })).json()
  assert.deepEqual(grid.learners, [{ nickname: 'Ana', mastery: { add10: 90 } }])
})

test('no class or no consent means nothing is stored', async () => {
  const { api, made } = await classWithAna()
  assert.equal((await api.request('/sync', json({ id: ID, n: 'Ana', a: '' }))).status, 400)
  assert.equal((await api.request('/sync', json({ id: ID, n: 'Ana', c: made.code, a: '' }))).status, 400)
  assert.equal((await api.request('/sync', json({ n: 'Ana', c: made.code, k: 1 }))).status, 400)
})

test('parent can see and delete a child\'s data; teacher can delete a class', async () => {
  const { api, made } = await classWithAna()
  const seen = await (await api.request(`/learners/${ID}`)).json()
  assert.equal(seen.answers.length, 10)
  assert.equal(seen.learner.nickname, 'Ana')
  assert.deepEqual(await (await api.request(`/learners/${ID}`, { method: 'DELETE' })).json(), { deleted: true })
  assert.equal((await api.request(`/learners/${ID}`)).status, 404)

  const again = await classWithAna()
  const del = await again.api.request(`/classes/${again.made.code}`, { method: 'DELETE', headers: { 'x-teacher-key': again.made.teacherKey } })
  assert.equal(del.status, 200)
  assert.equal((await again.api.request(`/learners/${ID}`)).status, 404)
  assert.equal((await again.api.request(`/classes/${again.made.code}/exists`)).status, 404)
  void made
})

test('inactive data is deleted after the retention period', async () => {
  const { db, api } = await classWithAna()
  cleanup(db, Date.now() + RETENTION_MS - 60_000)
  assert.equal((await api.request(`/learners/${ID}`)).status, 200)
  cleanup(db, Date.now() + RETENTION_MS + 60_000)
  assert.equal((await api.request(`/learners/${ID}`)).status, 404)
})

test('packs are listed with their size, in week order', async () => {
  const packs = loadPacks('./packs')
  assert.deepEqual(packs.map(p => p.id), ['grade1-week1', 'grade1-week2'])
  assert.ok(packs[0].bytes > 100)
  const res = await (await createApi(openDb(':memory:'), packs).request('/packs')).json()
  assert.equal(res.packs[1].url, '/packs/grade1-week2.json')
})
