import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openDb } from './db.js'
import { cleanup, createApi, loadPacks, RETENTION_MS } from './app.js'
import { decodeAnswers, encodeAnswers } from '../src/lib/wire.js'

const req = (body: unknown, method = 'POST', key?: string) => ({
  method, body: JSON.stringify(body), headers: { 'content-type': 'application/json', ...(key ? { 'x-teacher-key': key } : {}) },
})
const ID = 'a1b2c3d4e5f6a1b2c3d4e5f6'
const tenAnswers = encodeAnswers(Array.from({ length: 10 }, (_, i) => ({ skill: 'add10', ok: i !== 0, at: 1_765_400_000_000 + i * 7000 })))

async function setup() {
  const db = openDb(':memory:')
  const api = createApi(db)
  const made = await (await api.request('/classes', req({ name: 'Grade 1 Sampaguita', grade: 'Grade 1', seats: 3 }))).json()
  const sync = (seat = 2, a = tenAnswers) => api.request('/sync', req({ id: ID, n: 'Ana', c: made.code.toLowerCase(), s: seat, a }))
  const consent = (seat: number, on: boolean) => api.request(`/classes/${made.code}/seats/${seat}`, req({ consent: on }, 'PATCH', made.teacherKey))
  const grid = async () => (await (await api.request(`/classes/${made.code}`, { headers: { 'x-teacher-key': made.teacherKey } })).json())
  return { db, api, made, sync, consent, grid }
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

test('nothing is stored for a seat until the teacher has the signed form', async () => {
  const { sync, consent, grid, api, made } = await setup()
  const before = await sync()
  assert.equal(before.status, 403)
  assert.equal((await before.json()).pending, true)
  assert.equal((await api.request(`/learners/${ID}`)).status, 404)
  assert.equal((await (await api.request(`/classes/${made.code}/exists?seat=2`)).json()).seat.consent, false)

  assert.equal((await consent(2, true)).status, 200)
  assert.equal((await sync()).status, 200)
  const g = await grid()
  assert.equal(g.seats.length, 3)
  assert.equal(g.seats[1].nickname, 'Ana')
  assert.deepEqual(g.seats[1].mastery, { add10: 90 })
  assert.ok(g.seats[1].consentAt)
  assert.equal(g.seats[0].nickname, null)
})

test('the teacher sees the same recent accuracy as the student during a partial warm-up', async () => {
  const { sync, consent, grid } = await setup()
  await consent(2, true)
  await sync(2, encodeAnswers([{ skill: 'add10', ok: true, at: 1_765_400_000_000 }]))
  const { seats } = await grid()
  assert.deepEqual(seats[1].mastery, { add10: 100 })
  assert.deepEqual(seats[1].perfect, {})
})

test('withdrawing consent deletes the seat\'s data', async () => {
  const { sync, consent, grid, api } = await setup()
  await consent(2, true); await sync()
  await consent(2, false)
  assert.equal((await api.request(`/learners/${ID}`)).status, 404)
  assert.deepEqual((await grid()).seats[1].mastery, {})
  assert.equal((await sync()).status, 403)
})

test('unknown class, seat, or wrong teacher key is refused', async () => {
  const { api, made, sync } = await setup()
  assert.equal((await sync(9)).status, 400)
  assert.equal((await api.request('/sync', req({ id: ID, n: 'Ana', s: 1, a: '' }))).status, 403) // no class and no parent email: not saved
  assert.equal((await api.request(`/classes/${made.code}/seats/1`, req({ consent: true }, 'PATCH', 'wrong'))).status, 404)
  assert.equal((await api.request(`/classes/${made.code}`, { headers: { 'x-teacher-key': 'wrong' } })).status, 404)
})

test('teacher can add seats, delete a class; parent can see and delete data', async () => {
  const { api, made, sync, consent, grid } = await setup()
  assert.deepEqual(await (await api.request(`/classes/${made.code}/seats`, req({ count: 2 }, 'POST', made.teacherKey))).json(), { added: 2 })
  assert.equal((await grid()).seats.at(-1).seat, 5)
  await consent(2, true); await sync()
  assert.equal((await (await api.request(`/learners/${ID}`)).json()).answers.length, 10)
  assert.deepEqual(await (await api.request(`/learners/${ID}`, { method: 'DELETE' })).json(), { deleted: true })
  await sync()
  assert.equal((await api.request(`/classes/${made.code}`, { method: 'DELETE', headers: { 'x-teacher-key': made.teacherKey } })).status, 200)
  assert.equal((await api.request(`/learners/${ID}`)).status, 404)
  assert.equal((await api.request(`/classes/${made.code}/exists`)).status, 404)
})

test('inactive data is deleted after the retention period', async () => {
  const { db, api, sync, consent } = await setup()
  await consent(2, true); await sync()
  await cleanup(db, Date.now() + RETENTION_MS - 60_000)
  assert.equal((await api.request(`/learners/${ID}`)).status, 200)
  await cleanup(db, Date.now() + RETENTION_MS + 60_000)
  assert.equal((await api.request(`/learners/${ID}`)).status, 404)
})

test('packs are listed with their size, by level then week', async () => {
  const packs = loadPacks('./packs')
  const g1 = packs.filter(p => p.grade === '1')
  assert.deepEqual(g1.map(p => p.id), ['grade1-week1', 'grade1-week2', 'grade1-week3', 'grade1-week4'])
  assert.ok(g1[0].bytes > 100)
  // Voice clips are counted on their own, so families can choose to skip them.
  const g2 = packs.find(p => p.id === 'grade2-math-week1')!
  assert.ok(g2.voiceBytes > 0 && g2.voiceBytes < g2.bytes, 'voice size is part of the total')
  assert.equal(packs.find(p => p.id === 'grade7-math-week1')!.voiceBytes, 0)
  const order = { prek1: 0, prek2: 1, k: 2, '1': 3, '2': 4, '3': 5, '4': 6, '5': 7, '6': 8, '7': 9, '8': 10, '9': 11, '10': 12, '11': 13, '12': 14 } as Record<string, number>
  for (let i = 1; i < packs.length; i++) assert.ok(order[packs[i - 1].grade] <= order[packs[i].grade], 'levels in order')
  const res = await (await createApi(openDb(':memory:'), packs).request('/packs')).json()
  assert.equal(res.packs.find((p: { id: string }) => p.id === 'grade1-week2').url, '/packs/grade1-week2.json')
})

test('older grades are scored over their longer tests', async () => {
  const { masteryBySkill, sizesFor, passOf } = await import('../src/lib/mastery.js')
  const { skillById } = await import('../src/lib/skills.js')
  assert.deepEqual([sizesFor('g1').test, sizesFor('g5').test, sizesFor('g8').test, sizesFor('g12').test], [10, 15, 20, 25])
  assert.equal(passOf(20), 16)
  const windowOf = (id: string) => sizesFor(skillById(id)?.stage).test
  // 10 right in a row is a pass in Grade 1, but only half of a Grade 7 test.
  const run = (skill: string) => Array.from({ length: 10 }, (_, i) => ({ skill, ok: true, at: i }))
  const m = masteryBySkill([...run('cvc-a'), ...run('g7-linear-eq')], windowOf)
  assert.equal(m['cvc-a'], 100)
  assert.equal(m['g7-linear-eq'], 50)
})

test('perfect test credits require consent, merge across syncs and restore by sign-in code', async () => {
  const { consent, grid, api, made } = await setup()
  const credit = (form: string) => api.request('/sync', req({
    id: ID, n: 'Ana', c: made.code, s: 2, a: '', tests: { add10: [form], other: ['00000001'] },
  }))
  assert.equal((await credit('00000001')).status, 403)
  await consent(2, true)
  await credit('00000002')
  await credit('00000002')
  assert.deepEqual((await grid()).seats[1].perfect, { add10: 1 })
  const { code, tests } = await (await credit('00000003')).json()
  assert.deepEqual(tests, { add10: ['00000002', '00000003'] })
  assert.deepEqual((await grid()).seats[1].perfect, { add10: 2 })
  assert.deepEqual((await (await api.request('/signin', req({ code }))).json()).tests, tests)
  await consent(2, false)
  assert.deepEqual((await grid()).seats[1].perfect, {})
  assert.equal((await api.request('/learners/' + ID)).status, 404)
})
