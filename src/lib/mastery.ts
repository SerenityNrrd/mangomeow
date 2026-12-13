// Mastery rule shared by the app and the server, so kids and teachers see the same number.
// A skill's score is the share of correct answers among the last WINDOW answers,
// counting missing answers as not yet correct. 8 of the last 10 right = pass.
export const WINDOW = 10
export const PASS = 80
export const MASTERED = 90

export interface Answer {
  skill: string
  ok: boolean
  /** Unix time in ms when the child answered. */
  at: number
}

export function masteryBySkill(answers: Answer[]): Record<string, number> {
  const recent: Record<string, Answer[]> = {}
  for (const a of [...answers].sort((x, y) => x.at - y.at)) {
    const list = (recent[a.skill] ??= [])
    list.push(a)
    if (list.length > WINDOW) list.shift()
  }
  const out: Record<string, number> = {}
  for (const [skill, list] of Object.entries(recent)) {
    out[skill] = Math.round((list.filter(a => a.ok).length / WINDOW) * 100)
  }
  return out
}

export type Level = 'none' | 'learning' | 'passed' | 'mastered'
export const level = (pct: number | undefined): Level =>
  !pct ? 'none' : pct >= MASTERED ? 'mastered' : pct >= PASS ? 'passed' : 'learning'

// The unit loop (docs/CURRICULUM.md, "Mastery model"): quick check, learn, practice, unit test.
// Only quick-check, unit-test and review answers are recorded, so the last WINDOW answers are the latest unit test.
export const QUICK_CHECK = 5
export const PRACTICE_ITEMS = 5
export const TEST_ITEMS = WINDOW
/** Days to wait before each spaced review of a passed skill: about 1, 7 and 30 days. */
export const REVIEW_DAYS = [1, 7, 30]
export const percent = (right: number, of: number) => (of ? Math.round((right / of) * 100) : 0)
