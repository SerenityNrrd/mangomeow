import { SKILLS, type Stage } from './skills.js'

// Calendar arithmetic is on civil days, unaffected by daylight saving time.
const DAY = 86400000
const mod = (n: number, by: number) => ((n % by) + by) % by
const mondayIndex = (day: number) => mod(day + 3, 7)
export const dayNumber = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY

/** Alternate subjects while preserving the order within each subject. */
export function course(stage: Stage) {
  const subjects = ['math', 'read', 'fil', 'sci'].map(subject =>
    SKILLS.filter(s => s.stage === stage && s.subject === subject && s.lesson && s.pack))
  return Array.from({ length: Math.max(...subjects.map(list => list.length)) },
    (_, index) => subjects.flatMap(list => list.slice(index, index + 1))).flat()
}

/** Month is zero-based. A week keeps its unit across both month and year boundaries.
 * Once the whole course has appeared, repeat with fresh sets and a new challenge. */
export function monthPlan(stage: Stage, year: number, month: number, start: number) {
  const units = course(stage)
  const monday = start - mondayIndex(start)
  const first = Date.UTC(year, month, 1) / DAY
  const length = Date.UTC(year, month + 1, 1) / DAY - first
  return Array.from({ length }, (_, i) => {
    const date = first + i
    const weekday = mondayIndex(date)
    const week = Math.floor((date - monday) / 7)
    const unit = units[mod(week, units.length)]
    const cycle = Math.floor(week / units.length)
    const previous = week > 0 ? Math.min(week, units.length - 1) : units.length - 1
    const review = week === 0 || units.length === 1 ? unit : units[mod(week - 1 - mod(weekday, previous), units.length)]
    return {
      date, weekday, unit, review, cycle, optional: weekday >= 5,
      test: weekday === 3 || weekday === 4,
      set: 1000 + mod(date * 2, 9000), extraSet: 1000 + mod(date * 2 + 1, 9000),
    }
  })
}
export type CalendarDay = ReturnType<typeof monthPlan>[number]
