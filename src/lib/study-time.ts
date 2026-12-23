import type { Stage } from './skills.js'

export function studyMinutes(stage: Stage) {
  if (stage === 'prek1' || stage === 'prek2' || stage === 'k') return 30
  const grade = Number(stage.slice(1))
  return grade <= 2 ? 30 : grade <= 5 ? 60 : grade <= 8 ? 90 : grade <= 10 ? 120 : 240
}
export const breakAfter = (stage: Stage) => studyMinutes(stage) * 60000
export const restGap = 5 * 60000
type Clock = { id: string; at: number; elapsed: number; eyes: number }
export function clockAt(previous: Clock | null, id: string, now: number): Clock {
  if (!previous || previous.id !== id || now - previous.at >= restGap || now < previous.at)
    return { id, at: now, elapsed: 0, eyes: 0 }
  return { ...previous, at: now }
}
