import assert from 'node:assert/strict'
import { test } from 'node:test'
import { unzipSync } from 'fflate'
import { readPacket, schoolMonths, type Packet } from '../src/lib/month-packet.js'
import { STAGES } from '../src/lib/skills.js'
import { YearArchive, yearFiles } from '../src/lib/year-archive.js'

const packet: Packet = {
  stage: 'g6', month: '2027-06', start: Date.UTC(2027, 5, 7) / 86400000,
  size: 'Letter', weekends: true, extra: true,
}

test('a school year keeps one course start and three distinct monthly PDFs for every grade', () => {
  const months = schoolMonths(packet.month)
  assert.equal(months.length, 12)
  assert.equal(months[8], '2028-02')
  assert.equal(months[11], '2028-05')
  for (const { id: stage } of STAGES) {
    const files = yearFiles({ ...packet, stage }, 12, 'fil')
    assert.equal(new Set(files.map(f => f.path)).size, 36)
    for (const [i, file] of files.entries()) {
      const month = months[Math.floor(i / 3)]
      const q = new URL(file.url, 'https://example.invalid').searchParams
      assert.deepEqual(readPacket(q), { ...packet, stage, month })
      assert.equal(q.get('view'), ['plans', 'paper', 'key'][i % 3])
      assert.equal(q.get('lang'), 'fil')
      assert(file.path.startsWith(month + ' ') && file.path.endsWith('.pdf'))
      assert.equal(file.path.split('/').length, 2)
    }
  }
  assert.equal(yearFiles(packet, 10, 'en').at(-1)?.month, '2028-03')
  assert.match(yearFiles(packet, 1, 'fil')[2].path, /03 Mga susi sa pagwawasto - Baitang 6 - 2027-06\.pdf$/)
  assert.deepEqual(schoolMonths('2199-11'), ['2199-11', '2199-12'])
  assert.deepEqual(schoolMonths('2027-13'), [])
  for (const n of [-1, 0, 1.5, 13]) assert.throws(() => yearFiles(packet, n, 'en'))
})

const response = (body: string) => new Response(body, { headers: { 'Content-Type': 'application/pdf' } })
const sample = (n: number) => `%PDF-1.7\nfixture ${n}\n%%EOF\n`

test('one school archive contains the exact monthly downloads for every grade in curriculum order', () => {
  const files = yearFiles(packet, 12, 'en', true)
  assert.equal(files.length, STAGES.length * 36)
  assert.equal(new Set(files.map(f => f.path)).size, files.length)
  assert.equal(new Set(files.map(f => f.url)).size, files.length)
  assert.equal(new Set(files.map(f => f.path.split('/').slice(0, 2).join('/'))).size, 180)
  for (const [i, grade] of STAGES.entries()) {
    const standalone = yearFiles({ ...packet, stage: grade.id }, 12, 'en')
    const folder = String(i + 1).padStart(2, '0') + ' - ' + grade.title
    const entries = files.slice(i * 36, (i + 1) * 36)
    assert.deepEqual(entries, standalone.map(f => ({ ...f, path: folder + '/' + f.path })))
    for (const entry of entries) {
      const q = new URL(entry.url, 'https://example.invalid').searchParams
      assert.deepEqual(readPacket(q), { ...packet, stage: grade.id, month: entry.month })
    }
  }
  assert.deepEqual(yearFiles({ ...packet, stage: 'g12' }, 12, 'en', true), files)
  const short = yearFiles(packet, 2, 'fil', true)
  assert.equal(short.length, 90)
  assert.match(short.at(-1)!.path, /^15 - Baitang 12\/2027-07 Hulyo\/03 Mga susi sa pagwawasto/)
})

test('a school download paused between grades resumes at the same PDF and writes one complete ZIP', async () => {
  const job = new YearArchive(packet, 12, 'en', true)
  const files = yearFiles(packet, 12, 'en', true)
  const controller = new AbortController()
  let index = 0
  const request = async (url: string | URL | Request) => {
    assert.equal(String(url), files[index].url)
    if (index === 36 && !controller.signal.aborted) {
      controller.abort()
      return response(sample(index))
    }
    return response(sample(index++))
  }
  await assert.rejects(job.build(controller.signal, () => {}, request), { name: 'AbortError' })
  assert.equal(index, 36)
  const result = await job.build(new AbortController().signal, info => {
    assert.equal(info.done, index)
    assert.equal(info.grade, files[index].grade)
  }, request)
  const unzip = unzipSync(new Uint8Array(await result.arrayBuffer()))
  assert.deepEqual(Object.keys(unzip), files.map(file => file.path))
  files.forEach((file, i) => assert.equal(new TextDecoder().decode(unzip[file.path]), sample(i)))
})

test('a failed or truncated PDF resumes at the same file without duplicates or nested ZIPs', async () => {
  const job = new YearArchive(packet, 12, 'en')
  const signal = new AbortController().signal
  const recorded: number[] = []
  let index = -1
  const progress = ({ done }: { done: number }) => { recorded.push(done); index = done }
  await assert.rejects(job.build(signal, progress, async () => index === 3 ?
    new Response('busy', { status: 503, headers: { 'Retry-After': '0' } }) : response(sample(index))))
  await assert.rejects(job.build(signal, progress, async () => response('%PDF-1.7\n')))
  assert.deepEqual(recorded, [0, 1, 2, 3, 3, 3])
  const zip = await job.build(signal, progress, async () => response(sample(index)))
  assert.equal(recorded[6], 3)
  assert.equal(zip.type, 'application/zip')
  const files = unzipSync(new Uint8Array(await zip.arrayBuffer()))
  assert.equal(Object.keys(files).length, 36)
  const manifest = yearFiles(packet, 12, 'en')
  assert.deepEqual(Object.keys(files), manifest.map(file => file.path))
  manifest.forEach(({ path }, i) => assert.equal(new TextDecoder().decode(files[path]), sample(i)))
})

test('a temporary PDF service error retries exactly the current file and can be cancelled during the wait', async () => {
  const calls: string[] = []
  const controller = new AbortController()
  const job = new YearArchive(packet, 1, 'en')
  const zip = await job.build(controller.signal, () => {}, async url => {
    calls.push(String(url))
    if (calls.length === 2) return new Response(null, { status: 503, headers: { 'Retry-After': '0' } })
    return response(sample(calls.length))
  })
  assert.equal(calls.length, 4)
  assert.equal(calls[1], calls[2])
  assert.equal(Object.keys(unzipSync(new Uint8Array(await zip.arrayBuffer()))).length, 3)

  const waiting = new YearArchive(packet, 1, 'en')
  await assert.rejects(waiting.build(controller.signal, () => {}, async () => {
    setTimeout(() => controller.abort(), 0)
    return new Response(null, { status: 503, headers: { 'Retry-After': '10' } })
  }), { name: 'AbortError' })
})

test('cancelling a year stops before fetching the next file', async () => {
  const controller = new AbortController()
  let calls = 0
  const job = new YearArchive(packet, 12, 'en')
  await assert.rejects(job.build(controller.signal, () => {}, async () => {
    calls++
    controller.abort()
    return response(sample(0))
  }), { name: 'AbortError' })
  assert.equal(calls, 1)
  await assert.rejects(job.build(controller.signal, () => {}, async () => {
    calls++
    return response(sample(0))
  }), { name: 'AbortError' })
  assert.equal(calls, 1)
})
