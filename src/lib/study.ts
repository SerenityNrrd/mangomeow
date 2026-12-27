import { mergeLessons, type LessonSteps } from './progression.js'
import { SKILLS, SKILL_IDS, STAGES, type Stage } from './skills.js'
import { REVIEW_DAYS, type Answer } from './mastery.js'

export interface Study {
  lessons?: LessonSteps
  review: Record<string, { at: number; step: number }>
  weekly: Record<string, { at: number; right: number; of: number }>
  grade?: { at: number; stage: Stage }
}
const packs = new Set(SKILLS.map(s => s.pack))
const valid = (at: number) => Number.isSafeInteger(at) && at > 0 && at < 1e14
// Each skill/pack changes independently. An older offline copy cannot undo
// another device's later review. Equal timestamps keep the server's version.
export function mergeStudy(...states: (Study | undefined)[]) {
  const result: Study = { review: {}, weekly: {} }
  for (const state of states) {
    const grade = state?.grade
    if (grade && valid(grade.at) && STAGES.some(s => s.id === grade.stage) && grade.at > (result.grade?.at ?? 0))
      result.grade = { at: grade.at, stage: grade.stage }
    for (const [key, v] of Object.entries(state?.review ?? {})) {
      if (SKILL_IDS.has(key) && valid(v?.at) && Number.isInteger(v.step) && v.step >= 0 && v.step <= REVIEW_DAYS.length &&
          v.at > (result.review[key]?.at ?? 0)) result.review[key] = { at: v.at, step: v.step }
    }
    for (const [key, v] of Object.entries(state?.weekly ?? {})) {
      if (packs.has(key) && valid(v?.at) && Number.isInteger(v.right) && Number.isInteger(v.of) && v.of > 0 &&
          v.of <= 100 && v.right >= 0 && v.right <= v.of && v.at > (result.weekly[key]?.at ?? 0))
        result.weekly[key] = { at: v.at, right: v.right, of: v.of }
    }
  }
  const lessons = mergeLessons(...states.map(state => state?.lessons))
  if (Object.keys(lessons).length) result.lessons = lessons
  return result
}
export type Attempt = Answer & { event: string }
export const BATCH_SIZE = 200
export function recentAnswers(answers: Attempt[]) {
  const unique = new Map(answers.map(a => [a.event,a]))
  const counts = new Map<string,number>()
  return [...unique.values()].sort((a,b) => b.at - a.at || (a.event < b.event ? 1 : -1)).filter(a => {
    const n = counts.get(a.skill) ?? 0
    counts.set(a.skill, n + 1)
    return n < 30
  }).reverse()
}
