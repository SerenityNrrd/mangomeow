import { test } from 'node:test'
import assert from 'node:assert/strict'
import { complete, formId, mergeTests, perfectForm } from '../src/lib/progression.js'
import { course, monthPlan } from '../src/lib/schedule.js'
import { sizesFor } from '../src/lib/mastery.js'
import { SKILLS, STAGES } from '../src/lib/skills.js'
import { paperChoices, tracingPages } from '../src/lib/sheet-format.js'

test('each unit needs two different full perfect tests, regardless of checks or repeated attempts', () => {
  for (const { id, stage } of SKILLS) {
    const round = Array.from({ length: sizesFor(stage).test }, (_, i) => ({ item: { skill: id, key: String(i) }, ok: true }))
    for (const mode of ['check', 'practice', 'review', 'weekly']) assert.equal(perfectForm(id, mode, round), null)
    assert.equal(perfectForm(id, 'test', round.slice(1)), null)
    assert.equal(perfectForm(id, 'test', round.map((r, i) => ({ ...r, ok: i > 0 }))), null)
    const first = perfectForm(id, 'test', round)
    assert.ok(first)
    const one = mergeTests({ [id]: [first, first] })
    assert.equal(complete(one, id), false)
    if (!['pk2-write09', 'pk2-letters'].includes(id)) {
      assert.equal(formId(id, round.map(r => r.item).reverse()), first)
    }
    round[0].item.key = 'new prompt'
    const second = perfectForm(id, 'test', round)
    const both = mergeTests(one, { [id]: [second, 'deadbeef'] })
    assert.deepEqual(both[id], [first, second])
    assert.ok(complete(both, id))
  }
  assert.deepEqual(mergeTests(null, { unknown: ['deadbeef'], add10: ['invalid', false] }), {})
})

test('the calendar covers every day across leap years, year changes and repeated courses', () => {
  const start = Date.UTC(2026, 0, 1) / 86400000
  for (const { id } of STAGES) {
    const sequence = course(id)
    const expected = SKILLS.filter(s => s.stage === id)
    assert.deepEqual(new Set(sequence), new Set(expected))
    for (const subject of new Set(sequence.map(s => s.subject))) {
      assert.deepEqual(sequence.filter(s => s.subject === subject), expected.filter(s => s.subject === subject))
    }
    const covered = new Set<string>()
    let last
    for (let year = 2026; year <= 2029; year++) {
      const sets = new Set<number>()
      for (let month = 0; month < 12; month++) {
        const days = monthPlan(id, year, month, start)
        assert.equal(days.length, new Date(Date.UTC(year, month + 1, 0)).getUTCDate())
        for (const d of days) {
          const weekday = new Date(d.date * 86400000).getUTCDay()
          assert.equal(d.optional, weekday === 0 || weekday === 6)
          assert.equal(d.test, weekday === 4 || weekday === 5)
          assert.equal(d.review.stage, id)
          if (last) {
            assert.equal(d.date, last.date + 1)
            if (weekday !== 1) assert.equal(d.unit.id, last.unit.id)
          }
          for (const n of [d.set, d.extraSet]) {
            assert.ok(n >= 1000 && n <= 9999 && !sets.has(n))
            sets.add(n)
          }
          if (!d.optional) covered.add(d.unit.id)
          last = d
        }
      }
      assert.equal(covered.size, sequence.length)
      covered.clear()
    }
  }
})

test('printing keeps numeric choices when required and balances tracing rows', () => {
  const item = { answer: 3, options: [4, 3, 6, 8], data: { kind: 'prime' } }
  assert.deepEqual(paperChoices('m46-factors', item), { letters: 'abcd', append: true })
  assert.equal(paperChoices('m710-eq', { ...item, data: { typed: true } }).letters, '')
  const forms = 'AaBbCcDdEeFfGgHhIiJj'.split('')
  const pages = tracingPages(forms)
  assert.deepEqual(pages.flat(), forms)
  assert.ok(pages.every(p => p.length % 2 === 0 && p.length <= 6))
  assert.deepEqual(tracingPages('0123456789'.split('')).map(p => p.length), [5, 5])
})
