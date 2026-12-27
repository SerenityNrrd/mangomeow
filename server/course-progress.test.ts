import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courseProgress, prerequisites } from '../src/lib/course-progress.js'
import { passOf, sizesFor } from '../src/lib/mastery.js'
import { lessonProgress, mergeLessons, quizPassed, type LessonSteps } from '../src/lib/progression.js'
import { SKILLS, STAGES } from '../src/lib/skills.js'

test('all playable lessons open independently except direct prerequisites in their subject', () => {
  for (const [id, deps] of Object.entries(prerequisites)) {
    const i = SKILLS.findIndex(s => s.id === id && s.lesson)
    assert.ok(i >= 0 && deps.length && deps.length === new Set(deps).size, id)
    for (const dep of deps) {
      // Earlier in the same subject implies no cycles, even in multi-step chains.
      assert.ok(SKILLS.slice(0, i).some(s => s.id === dep && s.lesson &&
        s.subject === SKILLS[i].subject && s.stage === SKILLS[i].stage), id + ' needs ' + dep)
    }
  }
  for (const [i, { id: stage }] of STAGES.entries()) {
    const units = SKILLS.filter(s => s.stage === stage && s.lesson)
    const empty = courseProgress(stage, {})
    assert.ok(units.length && empty.total === units.length)
    assert.equal(empty.finished, 0)
    assert.equal(empty.nextLevel, undefined)
    const lessons: LessonSteps = {}
    for (const { subject, rows } of empty.subjects) {
      assert.deepEqual(rows.map(r => r.skill), units.filter(s => s.subject === subject))
      for (const { skill, missing, available } of rows) {
        assert.equal(available, !prerequisites[skill.id])
        assert.deepEqual(missing.map(m => m.id), prerequisites[skill.id] ?? [])
      }
    }
    // Always choose the last open lesson, regardless of subject or catalog order.
    for (let n = 0; n < units.length; n++) {
      const progress = courseProgress(stage, lessons)
      assert.equal(progress.finished, n)
      assert.equal(progress.gradeDone, false)
      assert.equal(progress.nextLevel, undefined)
      const open = progress.subjects.flatMap(g => g.rows).filter(row => row.available).at(-1)!
      assert.ok(open && !open.done && !open.missing.length)
      lessons[open.skill.id] = 'passed'
    }
    const all = courseProgress(stage, lessons)
    assert.equal(all.gradeDone, true)
    assert.equal(all.nextLevel, STAGES[i+1]?.id)
  }
})

test('only a full passing quiz in this lesson earns credit at each grade’s threshold', () => {
  for (const { id, stage } of SKILLS) {
    const n = sizesFor(stage).test
    const quiz = Array.from({length:n}, (_,i) => ({ item:{skill:id}, ok:i < passOf(n) }))
    assert.equal(quizPassed(id, quiz), true)
    assert.equal(quizPassed(id, quiz.slice(0,-1)), false)
    assert.equal(quizPassed(id, [...quiz, quiz[0]]), false)
    quiz[0].ok = false
    assert.equal(quizPassed(id, quiz), false)
    quiz[0] = {item:{skill:'other'},ok:true}
    assert.equal(quizPassed(id, quiz), false)
  }
})

test('a previous perfect test counts once, failed attempts and stale devices cannot undo a pass', () => {
  const steps = lessonProgress({'cvc-a':['12345678']}, {'cvc-a':'learn','cvc-i':'ready'})
  const english = (s: LessonSteps) => courseProgress('g1', s).subjects.find(g => g.subject === 'read')!.rows
  assert.deepEqual(english(steps).at(-1)!.missing.map(s=>s.id), ['cvc-i'])
  assert.ok(english(steps)[2].available)
  assert.deepEqual(mergeLessons({'cvc-i':'learn'}, steps, {bad:'passed',add10:'wrong' as never}), steps)
  assert.ok(english(mergeLessons({'cvc-i':'passed'},steps)).at(-1)!.available)
  assert.ok(english({'g1-spell':'passed'}).at(-1)!.done)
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
