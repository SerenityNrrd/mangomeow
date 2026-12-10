// Everything a child does is kept on the phone first, then sent in small batches when online.
import { masteryBySkill, type Answer } from './mastery'

export interface Learner { id: string; nickname: string; classCode: string | null; className?: string }

const read = <T,>(key: string, fallback: T): T => {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback } catch { return fallback }
}
const write = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage full or blocked: keep going in memory */ }
}

const newId = () => {
  const b = new Uint8Array(12); crypto.getRandomValues(b)
  return Array.from(b, x => x.toString(16).padStart(2, '0')).join('')
}

export const getLearner = () => read<Learner | null>('mm.learner', null)
export function saveLearner(nickname: string, classCode: string | null, className?: string): Learner {
  const l: Learner = { id: getLearner()?.id ?? newId(), nickname, classCode, className }
  write('mm.learner', l)
  return l
}
export function forgetLearner() {
  for (const k of ['mm.learner', 'mm.answers', 'mm.queue']) try { localStorage.removeItem(k) } catch { /* ignore */ }
}

export const getAnswers = () => read<Answer[]>('mm.answers', [])
export const getMastery = () => masteryBySkill(getAnswers())

export function recordAnswer(skill: string, ok: boolean) {
  const a: Answer = { skill, ok, at: Date.now() }
  // Keep only what the mastery rule needs on the phone, so storage stays tiny.
  const all = [...getAnswers(), a]
  const bySkill = all.filter(x => x.skill === skill)
  write('mm.answers', bySkill.length > 30 ? all.filter(x => x !== bySkill[0]) : all)
  write('mm.queue', [...read<Answer[]>('mm.queue', []), a])
}

export const pendingCount = () => read<Answer[]>('mm.queue', []).length

let syncing = false
/** Sends queued answers in one request. Safe to call often; it does nothing offline. */
export async function sync(): Promise<boolean> {
  const learner = getLearner()
  const queue = read<Answer[]>('mm.queue', [])
  if (!learner || syncing || !navigator.onLine) return false
  syncing = true
  try {
    const res = await fetch('/api/sync', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ learnerId: learner.id, nickname: learner.nickname, classCode: learner.classCode, answers: queue }),
    })
    if (!res.ok) return false
    const sent = new Set(queue.map(a => a.at + a.skill))
    write('mm.queue', read<Answer[]>('mm.queue', []).filter(a => !sent.has(a.at + a.skill)))
    return true
  } catch { return false } finally { syncing = false }
}

export interface TeacherClass { code: string; teacherKey: string; name: string }
export const getTeacherClass = () => read<TeacherClass | null>('mm.teacher', null)
export const saveTeacherClass = (c: TeacherClass | null) => write('mm.teacher', c)

/** Real bytes this visit downloaded, from the browser's own resource timing. */
export function bytesThisVisit(): number {
  try {
    const entries = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')] as PerformanceResourceTiming[]
    return entries.reduce((n, e) => n + (e.transferSize || 0), 0)
  } catch { return 0 }
}
export const formatBytes = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`)
