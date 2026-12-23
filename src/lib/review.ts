// Spaced review: a passed skill comes back in mixed review after about 1, 7 and 30 days, so it sticks.
// Preserve each review date across devices. Older records can be rebuilt from answers.
import { REVIEW_DAYS } from './mastery'
import { complete } from './progression'
import { SKILLS } from './skills'
import { getAnswers, getTests, scheduleSync } from './store'

interface Rec { /** When the current wait began. */ at: number; /** Index into REVIEW_DAYS; done when it reaches the end. */ step: number }

const KEY = 'mm.review'
const DAY = 24 * 3600 * 1000
const read = (): Record<string, Rec> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } }
const write = (v: Record<string, Rec>) => { try { localStorage.setItem(KEY, JSON.stringify(v)); scheduleSync() } catch { /* full */ } }

/** Every skill the child has ever passed, with its review schedule. */
function records(): Record<string, Rec> {
  const recs = read()
  const tests = getTests()
  let changed = false
  // Earlier versions inferred passes from a rolling score, including reviews.
  for (const id of Object.keys(recs)) {
    if (!complete(tests, id)) { delete recs[id]; changed = true }
  }
  for (const s of SKILLS) {
    if (recs[s.id] || !complete(tests, s.id)) continue
    // Passed before reviews existed, or on another phone: start the schedule from the last answer.
    const last = Math.max(0, ...getAnswers().filter(a => a.skill === s.id).map(a => a.at))
    recs[s.id] = { at: last || Date.now(), step: 0 }
    changed = true
  }
  if (changed) write(recs)
  return recs
}

/** A passed unit stays unlocked, even if a later review dips in accuracy. */
export const everPassed = (skill: string) => complete(getTests(), skill)

/** Called when a unit test is passed: the first review comes in about a day. */
export function markPassed(skill: string, now = Date.now()) {
  write({ ...records(), [skill]: { at: now, step: 0 } })
}

/** Skills whose review is due now, most overdue first. */
export function dueReviews(now = Date.now()): string[] {
  const recs = records()
  const due = (id: string) => recs[id].at + REVIEW_DAYS[recs[id].step] * DAY
  return Object.keys(recs)
    .filter(id => recs[id].step < REVIEW_DAYS.length && now >= due(id))
    .sort((a, b) => due(a) - due(b))
}

/** All right: wait for the next, longer gap. Any miss: start the gaps again from 1 day. */
export function reviewDone(skill: string, allRight: boolean, now = Date.now()) {
  const recs = records()
  const r = recs[skill]
  if (!r) return
  recs[skill] = { at: now, step: allRight ? r.step + 1 : 0 }
  write(recs)
}
