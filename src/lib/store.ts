import { saveHelper } from './helpers'
// Everything a child does is kept on the phone first, then sent in small batches when online.
import { skillById, type Stage } from './skills'
import { masteryBySkill, sizesFor, type Answer } from './mastery'
import { mergeTests, type PerfectTests } from './progression'
import { encodeAnswers } from './wire'

export interface Learner {
  id: string
  nickname: string
  classCode: string | null
  /** Numbered student ID in the class. The teacher keeps the real name on their own list. */
  seat?: number
  className?: string
  /** True while consent is pending (signed form not yet received, or parent email not yet confirmed): answers wait on the phone. */
  waiting?: boolean
  /** Code on the child's sign-in card. Exists once the learner is saved on the server. */
  signInCode?: string
  /** A parent confirmation email was sent for this home learner. */
  emailSent?: boolean
  /** Level the child is on (Pre-K1 to Grade 1), chosen by a grown-up. Kept on this phone only. */
  stage?: Stage
}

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
/** The child's level. Learners from before levels existed are in Grade 1. */
export const learnerStage = (l: Learner | null): Stage => l?.stage ?? 'g1'
export function setStage(stage: Stage) {
  const l = getLearner()
  if (l) write('mm.learner', { ...l, stage })
}
export function saveLearner(nickname: string, classCode: string | null, seat?: number, className?: string, waiting?: boolean, stage?: Stage): Learner {
  const l: Learner = { id: getLearner()?.id ?? newId(), nickname, classCode, seat, className, waiting, stage: stage ?? getLearner()?.stage }
  write('mm.learner', l)
  return l
}
/** Deletes the child's data from the server (if any was shared) and from this phone. */
export async function deleteMyData(): Promise<boolean> {
  const l = getLearner()
  if (l?.classCode || l?.signInCode || l?.emailSent) {
    try { const r = await fetch(`/api/learners/${l.id}`, { method: 'DELETE' }); if (!r.ok && r.status !== 404) return false } catch { return false }
  }
  saveHelper(null, l?.id)
  for (const k of ['mm.learner', 'mm.answers', 'mm.queue', 'mm.review', 'mm.weekly', 'mm.tests', 'mm.pendingTests']) try { localStorage.removeItem(k) } catch { /* ignore */ }
  return true
}

export const getTests = () => mergeTests(read<PerfectTests>('mm.tests', {}))

export function savePerfect(id: string, form: string) {
  const current = getTests()
  const tests = mergeTests(current, { [id]: [form] })
  if (tests[id]?.length !== current[id]?.length) {
    write('mm.tests', tests)
    // The last answer may already have synced before the child tapped Finish.
    write('mm.pendingTests', mergeTests(read('mm.pendingTests', {}), { [id]: [form] }))
  }
  return tests
}

export const getAnswers = () => read<Answer[]>('mm.answers', [])
/** How many recent answers count for a skill: its unit test length. */
export const windowOf = (id: string) => sizesFor(skillById(id)?.stage).test
export const getMastery = () => masteryBySkill(getAnswers(), windowOf)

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
  if (import.meta.env.MODE === 'classroom') return false
  const learner = getLearner()
  const queue = read<Answer[]>('mm.queue', [])
  // Children with no class and no parent-confirmed save keep everything on the phone: nothing is sent.
  if (!learner) return false
  if (!learner.classCode && !learner.signInCode && !learner.emailSent) { write('mm.queue', queue.slice(-500)); return false }
  // Send even an empty batch while there's no sign-in code yet, so the card appears as soon as consent is in.
  const tests = mergeTests(read('mm.pendingTests', {}))
  if (syncing || !navigator.onLine || (!queue.length && !Object.keys(tests).length && learner.signInCode)) return false
  syncing = true
  try {
    // About 4 bytes per answer (see wire.ts). A week of practice is well under 1 KB.
    const res = await fetch('/api/sync', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: learner.id, n: learner.nickname, c: learner.classCode ?? undefined, s: learner.seat, a: encodeAnswers(queue), tests }),
    })
    if (getLearner()?.id !== learner.id) return false
    // 403 = the teacher doesn't have the signed consent form yet. Keep the answers here until they do.
    if (res.status === 403) { if (!learner.waiting) write('mm.learner', { ...getLearner(), waiting: true }); return false }
    if (!res.ok) return false
    const { code, tests: confirmed } = await res.json()
    if (getLearner()?.id !== learner.id) return false
    if (confirmed) {
      write('mm.tests', mergeTests(confirmed, getTests()))
      const pending = mergeTests(read('mm.pendingTests', {}))
      for (const [id, forms] of Object.entries(tests)) {
        pending[id] = pending[id]?.filter(f => !forms.includes(f)) ?? []
      }
      write('mm.pendingTests', mergeTests(pending))
    }
    write('mm.learner', { ...getLearner(), waiting: false, signInCode: code })
    const sent = new Set(queue.map(a => a.at + a.skill))
    write('mm.queue', read<Answer[]>('mm.queue', []).filter(a => !sent.has(a.at + a.skill)))
    return true
  } catch { return false } finally { syncing = false }
}

export interface TeacherClass { code: string; teacherKey: string; name: string; grade?: string | null }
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

/** Signs this phone in as the learner with this code, and brings their saved progress back. */
export async function signIn(code: string): Promise<Learner> {
  const res = await fetch('/api/signin', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error ?? 'Could not sign in. Check your signal.')
  // The level isn't stored on the server: take it from the last skill they practiced.
  const last = (body.answers as Answer[]).reduce<Answer | null>((a, b) => (!a || b.at > a.at ? b : a), null)
  const l: Learner = { id: body.id, nickname: body.nickname, classCode: body.classCode, seat: body.seat ?? undefined, className: body.className ?? undefined, signInCode: body.code, waiting: false, stage: last ? skillById(last.skill)?.stage : undefined }
  write('mm.learner', l)
  // The phone now belongs to this learner: their saved answers replace whatever was here.
  write('mm.answers', (body.answers as Answer[]).sort((a, b) => a.at - b.at))
  write('mm.queue', [])
  write('mm.tests', mergeTests(body.tests))
  write('mm.pendingTests', {})
  // Review dates are rebuilt from these answers (see review.ts).
  try { localStorage.removeItem('mm.review'); localStorage.removeItem('mm.weekly') } catch { /* ignore */ }
  return l
}

/** Asks the server to email the parent a confirmation link. Clicking it saves the child's progress. */
export async function sendParentEmail(email: string): Promise<void> {
  const l = getLearner()
  if (!l) throw new Error('No learner on this phone')
  const res = await fetch(`/api/learners/${l.id}/email`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, n: l.nickname, consent: true }) })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error ?? 'Could not send. Check your signal.')
  write('mm.learner', { ...l, emailSent: true })
}

export const formatCode = (c: string) => `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`
export const signInUrl = (code: string) => `${location.origin}/signin#${code}`
