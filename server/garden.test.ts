import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { duration, gardenTrack, lines, pickTime, revealTime } from '../src/lib/garden.js'

test('the animated story has one timed highlight per word in the matching audio file', () => {
  const file = new URL(gardenTrack, 'https://example.com')
  const hash = createHash('sha256').update(readFileSync('.' + file.pathname)).digest('hex')
  assert.equal(file.searchParams.get('v'), hash.slice(0, 12))
  assert.equal(lines[0].start, 0)
  for (const [i, line] of lines.entries()) {
    const end = lines[i + 1]?.start ?? duration
    assert.equal(line.marks.length, line.text.split(/\s+/).length, line.text)
    let last = line.start - 1
    for (const mark of line.marks) {
      assert.ok(mark > last && mark < end, line.text)
      last = mark
    }
  }
})

test('the prediction stops after the question and before the spoken and illustrated reveal', () => {
  const answer = lines.findIndex(line => line.start === revealTime)
  assert.ok(answer > 0)
  assert.match(lines[answer].text, /^A chrysalis!/)
  assert.ok(lines[answer - 1].marks.at(-1)! < pickTime && pickTime < revealTime)
})
