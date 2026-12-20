import { test } from 'node:test'
import assert from 'node:assert/strict'
import { preparedYear } from '../src/lib/prepared-year.js'
import { matchesEdition, readyDownload } from '../src/lib/ready-download.js'
import { schoolMonths, type Packet } from '../src/lib/month-packet.js'
import { STAGES } from '../src/lib/skills.js'

const packet: Packet = {
  stage: 'g6', month: preparedYear.first, start: Date.parse(preparedYear.start + 'T00:00:00Z') / 86400000,
  size: 'A4', weekends: false, extra: false,
}

test('every grade and the school have distinct direct links to the published ZIPs', () => {
  assert.equal(schoolMonths(preparedYear.first).at(-1), preparedYear.last)
  const scopes = [...STAGES.map(s => s.id), 'all-grades' as const]
  assert.deepEqual(Object.keys(preparedYear.sizes).sort(), [...scopes].sort())
  const links = scopes.map(readyDownload)
  assert.equal(new Set(links.map(l => l.href)).size, scopes.length)
  for (const link of links) {
    const url = new URL(link.href)
    assert.equal(url.origin, 'https://github.com')
    assert(url.pathname.startsWith('/SerenityNrrd/mangomeow/releases/download/' + preparedYear.tag + '/MangoMeow-'))
    assert(url.pathname.endsWith(`-${preparedYear.first}-to-${preparedYear.last}-en-A4.zip`))
    assert.equal(url.search, '')
    assert(link.bytes > 0)
  }
  assert(readyDownload('g10').href.includes('/MangoMeow-grade-10-'))
  assert(readyDownload('all-grades').href.includes('/MangoMeow-all-grades-'))
})

test('only a matching school calendar and print settings can bypass the custom builder', () => {
  for (const { id: stage } of STAGES) assert(matchesEdition({ ...packet, stage }, 12, 'en'))
  const monday = packet.start - (packet.start + 3) % 7
  for (let day = -1; day <= 7; day++) {
    assert.equal(matchesEdition({ ...packet, start: monday + day }, 12, 'en'), day >= 0 && day < 7)
  }
  assert(!matchesEdition(packet, 11, 'en'))
  assert(!matchesEdition(packet, 12, 'fil'))
  const changes: Partial<Packet>[] = [{ size: 'Letter' }, { weekends: true }, { extra: true }, { month: preparedYear.last }]
  for (const change of changes) assert(!matchesEdition({ ...packet, ...change }, 12, 'en'))
})
