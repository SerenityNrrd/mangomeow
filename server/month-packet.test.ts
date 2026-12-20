import { test } from 'node:test'
import assert from 'node:assert/strict'
import { unzipSync } from 'fflate'
import { STAGES } from '../src/lib/skills.js'
import { packetDays, packetFilename, packetPapers, packetQuery, packetWeeks, readPacket, type Packet } from '../src/lib/month-packet.js'
import { monthlyDownloads } from './month-packet.js'

const options: Packet = {
  stage: 'g5', month: '2028-02', start: Date.UTC(2027, 7, 23) / 86400000,
  weekends: false, extra: false, size: 'A4',
}

test('all grades print the exact weekday sets and both scheduled tests, including leap day', () => {
  for (const { id: stage } of STAGES) {
    const packet = { ...options, stage }
    assert.deepEqual(readPacket(new URLSearchParams(packetQuery(packet))), packet)
    const days = packetDays(packet)
    const main = packetPapers(days, packet)
    assert.equal(days.length, 29)
    assert.equal(main.length, 21)
    assert.equal(main.filter(p => p.test).length, 8)
    assert.equal(main.at(-1)?.date, days[28].date)
    for (const paper of main) {
      const day = days[paper.date - days[0].date]
      assert.equal(paper.unit.stage, stage)
      assert.equal(day.optional, false)
      assert.equal(paper.unit.id, day.unit.id)
      assert.equal(paper.test, day.test)
      assert.equal(paper.set, day.set)
    }
    const all = packetPapers(days, { weekends: true, extra: true })
    assert.equal(new Set(all.map(p => p.set)).size, 58)
    for (const [i, day] of days.entries()) {
      assert.equal(all[i * 2].set, day.set)
      assert.deepEqual(all[i * 2 + 1], { date: day.date, unit: day.review, set: day.extraSet, extra: true, test: false })
    }
  }
})

test('teacher and student PDFs stay separate and exactly match the two ZIP entries', async () => {
  let calls = 0
  const api = monthlyDownloads(async (p, lang, view) => {
    calls++
    assert.equal(lang, 'fil')
    return Buffer.from(JSON.stringify({ view, sets: packetPapers(packetDays(p), p).map(paper => paper.set) }))
  })
  const endpoint = '/worksheets/month?' + packetQuery(options) + '&lang=fil&view='
  const [zip, student, keys] = await Promise.all(['both', 'paper', 'key'].map(view => api.request(endpoint + view)))
  assert.equal(zip.headers.get('content-type'), 'application/zip')
  const files = unzipSync(new Uint8Array(await zip.arrayBuffer()))
  assert.equal(Object.keys(files).length, 2)
  for (const [response, view] of [[student, 'paper'], [keys, 'key']] as const) {
    const filename = packetFilename(options, 'fil', view)
    assert.equal(response.headers.get('content-type'), 'application/pdf')
    assert.equal(response.headers.get('content-disposition'), 'attachment; filename="' + filename + '"')
    assert.deepEqual(new Uint8Array(await response.arrayBuffer()), files[filename])
    assert.equal(JSON.parse(Buffer.from(files[filename]).toString()).view, view)
  }
  assert.equal(calls, 2)
  await api.request(endpoint + 'key')
  assert.equal(calls, 2)
  await api.request(endpoint.replace('A4', 'Letter') + 'key')
  assert.equal(calls, 3)
})

test('reject unknown grades, dates, sizes, languages and copies before starting a browser', async () => {
  let calls = 0
  const api = monthlyDownloads(async () => { calls++; return Buffer.alloc(0) })
  for (const [key, value] of Object.entries({ grade: 'g13', month: '2027-13', start: '', weekends: 'yes', extra: 'all', size: 'custom', lang: 'fr', view: 'mixed' })) {
    const query = new URLSearchParams(packetQuery(options) + '&lang=en&view=paper')
    query.set(key, value)
    const response = await api.request('/worksheets/month?' + query)
    assert.equal(response.status, 400)
  }
  assert.equal(calls, 0)
})

test('weekly plans follow the printed sets across partial weeks, leap day and course restarts', () => {
  for (const { id: stage } of STAGES) {
    for (const month of ['2026-12', '2027-01', '2028-02', '2028-04']) {
      for (const weekends of [false, true]) for (const extra of [false, true]) {
        const packet = { ...options, stage, month, weekends, extra }
        const weeks = packetWeeks(packet)
        const days = packetDays(packet)
        assert.deepEqual(weeks.flat().flatMap(s => s.papers), packetPapers(days, packet))
        assert.deepEqual(weeks.flat().map(s => s.day), days.filter(d => !d.optional || weekends))
        for (const week of weeks) {
          assert.equal(new Set(week.map(s => s.day.unit.id)).size, 1)
          assert.ok(week.every((s, i) => s.day.weekday === week[0].day.weekday + i))
          assert.ok(week.every(s => s.papers.length === (extra ? 2 : 1)))
        }
      }
    }
  }
  const friday = packetWeeks({ ...options, month: '2027-01' })[0]
  assert.equal(friday.length, 1)
  assert.equal(friday[0].day.weekday, 4)
  assert.equal(friday[0].papers[0].test, true)
  const weekend = packetWeeks({ ...options, month: '2028-04', weekends: true })[0]
  assert.deepEqual(weekend.map(s => s.day.weekday), [5, 6])
})

test('lesson plans download on their own or with matching student and teacher PDFs', async () => {
  const api = monthlyDownloads(async (packet, lang, view) =>
    Buffer.from(JSON.stringify({ view, lang, packet })))
  const packet = { ...options, size: 'Letter', weekends: true, extra: true } as const
  const endpoint = '/worksheets/month?' + packetQuery(packet) + '&lang=en&view='
  const bundle = await api.request(endpoint + 'all')
  assert.equal(bundle.headers.get('content-type'), 'application/zip')
  const files = unzipSync(new Uint8Array(await bundle.arrayBuffer()))
  assert.equal(Object.keys(files).length, 3)
  for (const copy of ['plans', 'key', 'paper'] as const) {
    const filename = packetFilename(packet, 'en', copy)
    const response = await api.request(endpoint + copy)
    assert.equal(response.headers.get('content-type'), 'application/pdf')
    assert.deepEqual(new Uint8Array(await response.arrayBuffer()), files[filename])
    assert.deepEqual(JSON.parse(Buffer.from(files[filename]).toString()), { view: copy, lang: 'en', packet })
  }
})
