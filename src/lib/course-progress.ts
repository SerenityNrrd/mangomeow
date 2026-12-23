import { percent, sizesFor, type Answer } from './mastery.js'
import { complete, type PerfectTests } from './progression.js'
import { SKILLS, skillById, type Stage, type Subject } from './skills.js'

// Show accuracy over questions actually answered, including partial warm-ups.
// The existing mastery score treats missing responses as misses.
export function recentAccuracy(answers: Answer[]) {
  const totals = new Map<string, { correct: number; count: number; limit: number }>()
  for (const a of [...answers].sort((a, b) => a.at - b.at).reverse()) {
    const tally = totals.get(a.skill) ?? { correct: 0, count: 0, limit: sizesFor(skillById(a.skill)?.stage).test }
    if (tally.count >= tally.limit) continue
    tally.count++
    if (a.ok) tally.correct++
    totals.set(a.skill, tally)
  }
  return Object.fromEntries(Array.from(totals, ([id, t]) => [id, percent(t.correct, t.count)]))
}

// The road and tracker must agree about the next available lesson. Recent
// accuracy is useful feedback but only two distinct perfect tests unlock it.
export function courseProgress(stage: Stage, tests: PerfectTests, answers: Answer[]) {
  const units = SKILLS.filter(s => s.stage === stage && s.lesson)
  const ids = new Set(units.map(s => s.id))
  const recent = answers.filter(a => ids.has(a.skill))
  const accuracy = recentAccuracy(recent)
  const subjects = (['math', 'fil', 'read', 'sci'] as Subject[]).flatMap(subject => {
    const list = units.filter(s => s.subject === subject)
    if (!list.length) return []
    const next = list.find(s => !complete(tests, s.id))
    const rows = list.map(skill => ({
      skill, perfect: tests[skill.id]?.length ?? 0, accuracy: accuracy[skill.id],
      done: complete(tests, skill.id), available: skill === next,
    }))
    return [{ subject, rows, finished: rows.filter(row => row.done).length }]
  })
  return {
    subjects, total: units.length, finished: subjects.reduce((n, group) => n + group.finished, 0),
    last: recent.reduce<Answer | undefined>((last, a) => !last || last.at < a.at ? a : last, undefined),
  }
}
