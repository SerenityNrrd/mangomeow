import { percent, sizesFor, type Answer } from './mastery.js'
import type { LessonSteps } from './progression.js'
import { SKILLS, skillById, STAGES, type Stage, type Subject } from './skills.js'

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

// List order suggests a route. Only direct dependencies within the same
// subject and grade limit choice. Keep old offline packs usable by ID.
export const prerequisites: Record<string, string[]> = {
  'pk1-count10': ['pk1-count5'],
  'k-addsub10': ['k-bond10'],
  'k-pantig1': ['k-titik1'],
  'k-salita1': ['k-pantig1'],
  'k-cvc1': ['k-sounds1'],
  add20: ['add10', 'bond10'],
  'fil-pantig2': ['fil-pantig1'],
  'g1-fil-baybay': ['fil-pantig2'],
  'g1-spell': ['cvc-a', 'cvc-i'],
  'g2-addsub1000': ['g2-place1000', 'g2-addsub100'],
  'g2-bar': ['g2-addsub100'],
  'g2-spell': ['g2-digraphs', 'g2-blends'],
  'g2-fil-baybay': ['g2-fil-kambal'],
  'g3-divrem': ['g3-times'],
  'g3-spell': ['g3-r-vowels'],
  'g3-fil-baybay': ['g3-fil-salita'],
  'g4-fracadd': ['g4-factors'],
  'g4-paragraph': ['g4-main-details'],
  'g4-fil-talata': ['g4-fil-ideya'],
  'g6-percent': ['g6-ratio'],
  'g7-expressions': ['g7-integers'],
  'g7-linear-eq': ['g7-expressions'],
  'g7-inequalities': ['g7-linear-eq'],
  'g8-systems': ['g8-linear-functions'],
  'g8-eng-fallacies': ['g8-eng-argument'],
  'g9-quadratic-fn': ['g9-quadratic-eq'],
}

export function courseProgress(stage: Stage, lessons: LessonSteps, answers: Answer[] = []) {
  const units = SKILLS.filter(s => s.stage === stage && s.lesson)
  const ids = new Set(units.map(s => s.id))
  const recent = answers.filter(a => ids.has(a.skill))
  const accuracy = recentAccuracy(recent)
  const subjects = (['math', 'fil', 'read', 'sci'] as Subject[]).flatMap(subject => {
    const list = units.filter(s => s.subject === subject)
    if (!list.length) return []
    const rows = list.map(skill => {
      const step = lessons[skill.id]
      const done = step === 'passed'
      const missing = done ? [] : list.filter(s => prerequisites[skill.id]?.includes(s.id) && lessons[s.id] !== 'passed')
      return { skill, step, accuracy: accuracy[skill.id], done, missing, available: !done && !missing.length }
    })
    return [{ subject, rows, finished: rows.filter(row => row.done).length }]
  })
  const finished = subjects.reduce((n, group) => n + group.finished, 0)
  const gradeDone = units.length > 0 && finished === units.length
  return {
    subjects, total: units.length, finished, gradeDone,
    nextLevel: gradeDone ? STAGES[STAGES.findIndex(s => s.id === stage) + 1]?.id : undefined,
    last: recent.reduce<Answer | undefined>((last, a) => !last || last.at < a.at ? a : last, undefined),
  }
}
