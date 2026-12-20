import { test } from 'node:test'
import assert from 'node:assert/strict'
import { unzipSync } from 'fflate'
import { STAGES } from '../src/lib/skills.js'
import { packetDays, packetFilename, packetPapers, packetQuery, readPacket, type Packet } from '../src/lib/month-packet.js'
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
