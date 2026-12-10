import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openDb } from './db.js'
import { createApi, loadPacks } from './app.js'

const json = (body: unknown, headers: Record<string, string> = {}) => ({
  method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', ...headers },
})

test('class flow: create, sync answers, teacher sees mastery', async () => {
  const api = createApi(openDb(':memory:'))
  const made = await (await api.request('/classes', json({ name: 'Grade 1 Sampaguita' }))).json()
  assert.match(made.code, /^[A-Z2-9]{6}$/)

  const answers = Array.from({ length: 10 }, (_, i) => ({ skill: 'add10', ok: i !== 0, at: 1000 + i }))
  answers.push({ skill: 'not-a-skill', ok: true, at: 5 } as never)
  const synced = await (await api.request('/sync', json({ learnerId: 'kid-abc-123', nickname: 'Ana', classCode: made.code.toLowerCase(), answers }))).json()
  assert.equal(synced.saved, 10)
  assert.equal(synced.classCode, made.code)

  const denied = await api.request(`/classes/${made.code}`, { headers: { 'x-teacher-key': 'wrong' } })
  assert.equal(denied.status, 404)

  const grid = await (await api.request(`/classes/${made.code}`, { headers: { 'x-teacher-key': made.teacherKey } })).json()
  assert.deepEqual(grid.learners, [{ nickname: 'Ana', mastery: { add10: 90 } }])
})

test('sync rejects a missing learner id', async () => {
  const api = createApi(openDb(':memory:'))
  assert.equal((await api.request('/sync', json({ answers: [] }))).status, 400)
})

test('packs are listed with their size, in week order', async () => {
  const packs = loadPacks('./packs')
  assert.deepEqual(packs.map(p => p.id), ['grade1-week1', 'grade1-week2'])
  assert.ok(packs[0].bytes > 100)
  const res = await (await createApi(openDb(':memory:'), packs).request('/packs')).json()
  assert.equal(res.packs[1].url, '/packs/grade1-week2.json')
})
