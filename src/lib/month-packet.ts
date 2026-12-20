import { STAGES, type Stage } from './skills.js'
import { monthPlan, type CalendarDay } from './schedule.js'

export interface Packet {
  stage: Stage
  month: string
  start: number
  weekends: boolean
  extra: boolean
  size: 'A4' | 'Letter'
}
export type Copy = 'paper' | 'key'
export type PacketFile = Copy | 'plans'
export type Download = PacketFile | 'both' | 'all'

export const packetLabels = {
  plans: { en: 'Lesson plans', fil: 'Mga plano ng aralin' },
  paper: { en: 'Student worksheets', fil: 'Mga pagsasanay' },
  key: { en: 'Teacher answer keys', fil: 'Mga susi sa pagwawasto' },
}

export const packetRoute = (copy: PacketFile) => copy === 'plans' ? '/plan' : '/worksheet/month'

export function packetQuery(p: Packet) {
  return new URLSearchParams({
    grade: p.stage, month: p.month, start: String(p.start), size: p.size,
    weekends: p.weekends ? '1' : '0', extra: p.extra ? '1' : '0',
  }).toString()
}

// Only calendar choices cross the server boundary. No learner or class data.
export function readPacket(q: URLSearchParams): Packet | null {
  const stage = STAGES.find(s => s.id === q.get('grade'))?.id
  const month = q.get('month')
  const start = Number(q.get('start'))
  const size = q.get('size') ?? 'A4'
  if (['weekends', 'extra'].some(k => !['0', '1'].includes(q.get(k) ?? '0'))) return null
  if (!stage || !month || !/^2[01]\d\d-(0[1-9]|1[0-2])$/.test(month) ||
      !Number.isInteger(start) || start < Date.UTC(2000, 0) / 86400000 || start >= Date.UTC(2200, 0) / 86400000 ||
      (size !== 'A4' && size !== 'Letter')) return null
  return { stage, month, start, size, weekends: q.get('weekends') === '1', extra: q.get('extra') === '1' }
}

export function packetDays(p: Packet) {
  const [year, month] = p.month.split('-').map(Number)
  return monthPlan(p.stage, year, month - 1, p.start)
}

/** Keep the planner's actual units, test dates and set numbers, even in partial weeks. */
type Selection = Pick<Packet, 'weekends' | 'extra'>
function sessions(days: CalendarDay[], { weekends, extra }: Selection) {
  return days.filter(day => weekends || !day.optional).map(day => {
    const { date, unit, set, test, review, extraSet } = day
    const papers = [{ date, unit, set, test, extra: false }]
    if (extra) papers.push({ date, unit: review, set: extraSet, test: false, extra: true })
    return { day, papers }
  })
}

export function packetPapers(days: CalendarDay[], options: Selection) {
  return sessions(days, options).flatMap(session => session.papers)
}

// Use the actual weekday for the lesson index. A month may open on test day,
// or with only optional weekend practice from the previous teaching week.
export function packetWeeks(packet: Packet) {
  const weeks: ReturnType<typeof sessions>[] = []
  for (const session of sessions(packetDays(packet), packet)) {
    if (!weeks.length || session.day.weekday === 0) weeks.push([])
    weeks[weeks.length - 1].push(session)
  }
  return weeks
}

export function packetFilename(p: Packet, lang: string, copy: Download) {
  const grade = p.stage.replace(/^g/, 'grade-')
  const kind = {
    key: 'teacher-keys.pdf', paper: 'student-worksheets.pdf', plans: 'lesson-plans.pdf',
    both: 'worksheets-and-keys.zip', all: 'plans-worksheets-and-keys.zip',
  }[copy]
  return `MangoMeow-${grade}-${p.month}-${lang}-${p.size}${p.weekends ? '-weekends' : ''}${p.extra ? '-extra' : ''}-${kind}`
}

// Keep one course anchor across the whole archive, including the change of year.
// The last supported month in the planner is December 2199.
export function schoolMonths(first: string) {
  if (!/^2[01]\d\d-(0[1-9]|1[0-2])$/.test(first)) return []
  const [year, month] = first.split('-').map(Number)
  return Array.from({ length: 12 }, (_, i) =>
    new Date(Date.UTC(year, month - 1 + i, 1)).toISOString().slice(0, 7)
  ).filter(month => month <= '2199-12')
}
