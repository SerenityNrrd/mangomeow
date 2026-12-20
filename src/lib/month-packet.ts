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
export type Download = Copy | 'both'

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
export function packetPapers(days: CalendarDay[], { weekends, extra }: Pick<Packet, 'weekends' | 'extra'>) {
  return days.filter(day => weekends || !day.optional).flatMap(({ date, unit, set, test, review, extraSet }) => {
    const papers = [{ date, unit, set, test, extra: false }]
    if (extra) papers.push({ date, unit: review, set: extraSet, test: false, extra: true })
    return papers
  })
}

export function packetFilename(p: Packet, lang: string, copy: Download) {
  const grade = p.stage.replace(/^g/, 'grade-')
  const kind = copy === 'key' ? 'teacher-keys.pdf' : copy === 'paper' ? 'student-worksheets.pdf' : 'worksheets-and-keys.zip'
  return `MangoMeow-${grade}-${p.month}-${lang}-${p.size}${p.weekends ? '-weekends' : ''}${p.extra ? '-extra' : ''}-${kind}`
}
