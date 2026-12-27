// Mastery rule shared by the app and the server, so kids and teachers see the same number.
// A skill's score is the share of correct answers among its last answers (as many as its unit test has),
// counting missing answers as not yet correct. The 80% and 90% accuracy bands do not unlock units (see progression.ts).
// Older learners get longer tests, so one lucky run of guesses can't pass a big skill.
export const WINDOW = 10
export const PASS = 80
export const MASTERED = 90

export interface Answer {
  skill: string
  ok: boolean
  /** Unix time in ms when the child answered. */
  at: number
}

/** `windowOf` gives how many recent answers count for a skill: its unit test length (see sizesFor). */
export function masteryBySkill(answers: Answer[], windowOf: (skill: string) => number = () => WINDOW): Record<string, number> {
  const recent: Record<string, Answer[]> = {}
  for (const a of [...answers].sort((x, y) => x.at - y.at)) {
    const list = (recent[a.skill] ??= [])
    list.push(a)
    if (list.length > windowOf(a.skill)) list.shift()
  }
  const out: Record<string, number> = {}
  for (const [skill, list] of Object.entries(recent)) {
    out[skill] = Math.round((list.filter(a => a.ok).length / windowOf(skill)) * 100)
  }
  return out
}

export type Level = 'none' | 'learning' | 'passed' | 'mastered'
export const level = (pct: number | undefined): Level =>
  !pct ? 'none' : pct >= MASTERED ? 'mastered' : pct >= PASS ? 'passed' : 'learning'

// The unit loop (docs/CURRICULUM.md, "Mastery model"): learn, practice, quiz, with a quiz-first option.
// Accuracy includes quick checks, unit tests, mixed tests and reviews.
export const QUICK_CHECK = 5
export const PRACTICE_ITEMS = 5
export const TEST_ITEMS = WINDOW

/** How many questions each step has at a level. The quick check stays short everywhere. */
export interface Sizes { check: number; practice: number; test: number; review: number }
const SIZES: [RegExp, Sizes][] = [
  [/^g(4|5|6)$/, { check: QUICK_CHECK, practice: 6, test: 15, review: 5 }],
  [/^g(7|8|9|10)$/, { check: QUICK_CHECK, practice: 8, test: 20, review: 5 }],
  [/^g(11|12)$/, { check: QUICK_CHECK, practice: 8, test: 25, review: 5 }],
]
const EARLY: Sizes = { check: QUICK_CHECK, practice: PRACTICE_ITEMS, test: TEST_ITEMS, review: 3 }
/** Step sizes for a stage ('prek1' … 'g12'). Pre-K to Grade 3 keep 10-question tests. */
export const sizesFor = (stage: string | undefined): Sizes => SIZES.find(([re]) => stage && re.test(stage))?.[1] ?? EARLY
/** Right answers needed to pass, and to master, a test of n questions. */
export const passOf = (n: number) => Math.ceil((n * PASS) / 100)
export const masterOf = (n: number) => Math.ceil((n * MASTERED) / 100)
/** From Grade 7, a question with a number answer is typed on tests, not picked, so it can't be guessed. */
export const typedTests = (stage: string | undefined) => !!stage && /^g([7-9]|1[0-2])$/.test(stage)
/** From Grade 4, each week ends with a mixed test of the week's skills. */
export const weeklyTest = (stage: string | undefined) => !!stage && /^g([4-9]|1[0-2])$/.test(stage)
/** Days to wait before each spaced review of a passed skill: about 1, 7 and 30 days. */
export const REVIEW_DAYS = [1, 7, 30]
export const percent = (right: number, of: number) => (of ? Math.round((right / of) * 100) : 0)
