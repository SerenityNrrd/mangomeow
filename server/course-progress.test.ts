import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courseProgress } from '../src/lib/course-progress.js'
import { sizesFor } from '../src/lib/mastery.js'
import { mergeTests } from '../src/lib/progression.js'
import { SKILLS, STAGES } from '../src/lib/skills.js'

test('every grade shows its own units in lesson order and follows the two-test rule', () => {
  for (const { id: stage } of STAGES) {
    const empty = courseProgress(stage, {}, [])
    assert.equal(empty.total, SKILLS.filter(s => s.stage === stage && s.lesson).length)
    assert.equal(empty.finished, 0)
    assert.equal(empty.last, undefined)
    assert.ok(empty.subjects.length)
    for (const { subject, rows } of empty.subjects) {
      assert.deepEqual(rows.map(r => r.skill.id), SKILLS.filter(s => s.stage === stage && s.subject === subject && s.lesson).map(s => s.id))
      const skill = rows[0].skill.id
      const same = mergeTests({ [skill]: ['a1234567', 'a1234567'] })
      const first = courseProgress(stage, same, [{ skill, at: 1, ok: true }])
      const current = first.subjects.find(s => s.subject === subject)!.rows[0]
      assert.equal(current.accuracy, 100)
      assert.equal(current.perfect, 1)
      assert.ok(current.available && !current.done)
      const next = courseProgress(stage, mergeTests(same, { [skill]: ['b1234567'] }), [])
      assert.equal(next.finished, 1)
      const updated = next.subjects.find(s => s.subject === subject)!.rows
      assert.ok(updated[0].done && !updated[0].available)
      assert.equal(updated.findIndex(r => r.available), rows.length > 1 ? 1 : -1)
    }
  }
})

test('recent accuracy counts only scored answers, respects each test length and isolates grade history', () => {
  for (const { id: stage } of STAGES) {
    const skill = SKILLS.find(s => s.stage === stage && s.subject === 'math')!.id
    const other = SKILLS.find(s => s.stage !== stage)!.id
    const n = sizesFor(stage).test
    const history = [{ skill, at: 0, ok: false }, { skill: other, at: 100, ok: true }]
    const start = courseProgress(stage, {}, history)
    assert.equal(start.subjects[0].rows[0].accuracy, 0)
    assert.equal(start.subjects[0].rows[1].accuracy, undefined)
    const answers = [...history, ...Array.from({ length: n }, (_, i) => ({ skill, at: i + 1, ok: true }))]
    const progress = courseProgress(stage, {}, answers)
    assert.equal(progress.subjects[0].rows[0].accuracy, 100)
    assert.equal(progress.finished, 0)
    assert.equal(progress.last?.at, n)
    assert.equal(answers[0].at, 0)
  }
})
