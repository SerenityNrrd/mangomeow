// Everything a child does is kept on the phone first, then sent in small batches when online.
import { skillById, type Stage } from './skills'
import { masteryBySkill, sizesFor, type Answer } from './mastery'
import { lessonProgress, mergeLessons, type LessonStep, type LessonSteps, mergeTests, type PerfectTests } from './progression'
import { BATCH_SIZE, mergeStudy, recentAnswers, type Study, type Attempt } from './study'
import { newId, progressRequest } from './progress-api'
import { readHelper, saveHelper } from './helpers'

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
  revision?: number
  syncedAt?: number
  conflict?: boolean
  /** Android needs the specific grade installed locally before opening it. */
  stage?: Stage
}

const read = <T,>(key: string, fallback: T): T => {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback } catch { return fallback }
}
let storageFailed = false
export const storageProblem = () => storageFailed
const write = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true } catch { storageFailed = true; return false }
}

export const getLearner = () => read<Learner | null>('mm.learner', null)
/** The child's level. Learners from before levels existed are in Grade 1. */
export const learnerStage = (l: Learner | null): Stage => l?.stage ?? 'g1'
export function setStage(stage: Stage) {
  const l = getLearner()
  if (l && l.stage !== stage) {
    write('mm.learner', { ...l, stage })
    write('mm.gradeChoice', { stage, at: Date.now() })
    scheduleSync()
  }
}
export function saveLearner(nickname: string, classCode: string | null, seat?: number, className?: string, waiting?: boolean, stage?: Stage): Learner {
  const l: Learner = { id: getLearner()?.id ?? newId(), nickname, classCode, seat, className, waiting, stage: stage ?? getLearner()?.stage }
  write('mm.learner', l)
  if (stage) write('mm.gradeChoice', { stage, at: Date.now() })
  scheduleSync()
  return l
}
/** Deletes the child's data from the server (if any was shared) and from this phone. */
export async function deleteMyData(): Promise<boolean> {
  const l = getLearner()
  if (l?.classCode || l?.signInCode || l?.emailSent) {
    try { const r = await progressRequest(`/api/learners/${l.id}`); if (!r.ok && r.status !== 404) return false } catch { return false }
  }
  saveHelper(null, l?.id)
  for (const k of ['mm.learner', 'mm.answers', 'mm.queue', 'mm.review', 'mm.weekly', 'mm.lessons', 'mm.tests', 'mm.pendingTests', 'mm.gradeChoice', 'mm.learnTime', 'mm.sentStudy']) try { localStorage.removeItem(k) } catch { /* ignore */ }
  return true
}

export const getTests = () => mergeTests(read<PerfectTests>('mm.tests', {}))

const localLessons = () => read<LessonSteps>('mm.lessons', {})
export const getLessonSteps = () => lessonProgress(getTests(), localLessons())

export function saveLessonStep(id: string, step: LessonStep) {
  write('mm.lessons', mergeLessons(localLessons(), { [id]: step }))
  scheduleSync()
}

export function savePerfect(id: string, form: string) {
  const current = getTests()
  const tests = mergeTests(current, { [id]: [form] })
  if (tests[id]?.length !== current[id]?.length) {
    write('mm.tests', tests)
    // The last answer may already have synced before the child tapped Finish.
    write('mm.pendingTests', mergeTests(read('mm.pendingTests', {}), { [id]: [form] }))
  }
  scheduleSync()
  return tests
}

export const getAnswers = () => read<Answer[]>('mm.answers', [])
/** How many recent answers count for a skill: its unit test length. */
export const windowOf = (id: string) => sizesFor(skillById(id)?.stage).test
export const getMastery = () => masteryBySkill(getAnswers(), windowOf)

export function recordAnswer(skill: string, ok: boolean) {
  const a: Attempt = { skill, ok, at: Date.now(), event: newId() }
  // Persist before making any request. One retry always carries the same ID.
  write('mm.queue', [...queued(), a])
  const all = [...getAnswers(), a]
  const same = all.filter(x => x.skill === skill)
  write('mm.answers', same.length > 30 ? all.filter(x => x !== same[0]) : all)
  scheduleSync()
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

/** Asks the server to email the parent a confirmation link. The parent must still confirm on the website. */
export async function sendParentEmail(email: string, lang: string): Promise<void> {
  const l = getLearner()
  if (!l) throw new Error('No learner on this phone')
  const res = await progressRequest(`/api/learners/${l.id}/email`, { email, n: l.nickname, consent: true, lang })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || !body.sent) throw new Error(body.error ?? 'Could not send. Check your signal.')
  const current = getLearner()
  if (current?.id !== l.id || current.signInCode) return
  if (!write('mm.learner', { ...current, emailSent: true, waiting: true })) throw Error('Free some space on this device, then try again.')
  window.dispatchEvent(new Event(SYNC_EVENT))
  scheduleSync()
}

export const formatCode = (c: string) => `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`
export const signInUrl = (code: string) => `${location.origin}/signin#${code}`

// Assign IDs to pre-1.6 offline work once, before the first upload.
function queued() {
  const events = read<Attempt[]>('mm.queue', [])
  if (events.some(a => !a.event)) {
    for (const a of events) a.event ||= newId()
    if (!write('mm.queue', events)) throw Error('No room to prepare offline work')
  }
  return events
}
const localStudy = () => mergeStudy({
  lessons: localLessons(), review: read('mm.review', {}), weekly: read('mm.weekly', {}), grade: read('mm.gradeChoice', undefined),
})
const dirtyStudy = () => JSON.stringify(localStudy()) !== read('mm.sentStudy','')
export const pendingCount = () => read<Answer[]>('mm.queue', []).length + Object.keys(read('mm.pendingTests', {})).length
export const unsent = () => !!pendingCount() || (!!getLearner()?.signInCode && dirtyStudy())
export const localOnly = (l: Learner) => !l.classCode && !l.emailSent && !l.signInCode
export const SYNC_EVENT = 'mm-progress'
let running: Promise<boolean> | undefined
let scheduled: number | undefined
export function scheduleSync() {
  if (scheduled !== undefined || import.meta.env.MODE === 'classroom') return
  scheduled = window.setTimeout(() => { scheduled = undefined; void sync() }, 1800)
}

interface Snapshot {
  revision: number; code: string; answers?: Attempt[]; tests?: PerfectTests; study?: Study
}

function saveStudy(state: Study) {
  return write('mm.lessons', state.lessons ?? {}) && write('mm.review', state.review) && write('mm.weekly', state.weekly) && write('mm.gradeChoice', state.grade ?? null)
}

async function exchange() {
  let again = true
  while (again) {
    const learner = getLearner()
    if (!learner || localOnly(learner) || !navigator.onLine) return false
    if (learner.conflict) return false
    // Ask for the card first. Until consent, no answers, tests or study history leave this device.
    const checking = !learner.signInCode
    const events = checking ? [] : queued().slice(0,BATCH_SIZE)
    const study = localStudy(), tests = getTests()
    const res = await progressRequest('/api/sync', checking ? {
      id: learner.id, checkConsent: true, events, ...(learner.classCode ? {n:learner.nickname, c:learner.classCode, s:learner.seat} : {}),
    } : {
      id: learner.id, n: learner.nickname, c: learner.classCode, s: learner.seat, card: learner.signInCode,
      revision: learner.revision, events, tests: learner.revision === undefined || Object.keys(read('mm.pendingTests', {})).length ? tests : undefined, study: dirtyStudy() ? study : undefined,
    })
    const data: Snapshot & { ok: number; base: number; pending?: boolean } = await res.json()
    const current = getLearner()
    if (!current || current.id !== learner.id) return false
    if (checking && data.pending) {
      if (!current.signInCode && !current.waiting) write('mm.learner', { ...current, waiting:true })
      return false
    }
    if (!res.ok) {
      if (res.status === 403 || res.status === 409) write('mm.learner', { ...current, waiting: res.status === 403, conflict: res.status === 409 })
      return false
    }
    if (checking) {
      if (!data.code || !Number.isInteger(data.revision)) return false
      // Keep the queue intact for the first authenticated exchange, including work done while waiting.
      if (!current.signInCode && !write('mm.learner', { ...current, signInCode:data.code, waiting:false, revision:undefined })) return false
      continue
    }
    // A previous server or an interrupted response cannot acknowledge this batch.
    if (!Number.isInteger(data.revision) || !data.code || data.ok !== events.length ||
        (data.base !== learner.revision && !Array.isArray(data.answers))) return false
    if ((current.revision ?? -1) > data.revision) return false
    const sent = new Set(events.map(a => a.event))
    const remaining = queued().filter(a => !sent.has(a.event))
    const merged = mergeStudy(data.study ?? study, localStudy())
    if (data.answers && !write('mm.answers', recentAnswers([...data.answers, ...remaining]))) return false
    if (!saveStudy(merged) || !write('mm.sentStudy', JSON.stringify(data.study ?? study))) return false
    if (data.tests && !write('mm.tests', mergeTests(data.tests, getTests()))) return false
    const next = { ...current, revision: data.revision, waiting: false, conflict: false, signInCode: data.code, syncedAt: Date.now() }
    if (merged.grade && import.meta.env.MODE !== 'family') next.stage = merged.grade.stage
    if (!write('mm.learner', next) || !write('mm.queue', remaining)) return false
    const pending = mergeTests(read('mm.pendingTests', {}))
    for (const [id,forms] of Object.entries(pending)) {
      pending[id] = forms.filter(f => !tests[id]?.includes(f) && data.tests?.[id]?.length !== 2)
    }
    if (!write('mm.pendingTests', mergeTests(pending))) return false
    // During a rolling update an older server can omit the new lesson steps.
    // Keep them pending for the next sync instead of resending the same batch in a loop.
    if (dirtyStudy() && JSON.stringify(merged) === JSON.stringify(study)) return false
    again = remaining.length > 0 || pendingCount() > 0 || dirtyStudy()
  }
  return true
}

let failed = false
export const syncFailed = () => failed
export function sync(): Promise<boolean> {
  if (running) return running
  const l = getLearner()
  if (!l || localOnly(l) || import.meta.env.MODE === 'classroom' || !navigator.onLine) return Promise.resolve(false)
  running = exchange().catch(() => false).then(ok => {
    failed = !ok
    return ok
  }).finally(() => {
    running = undefined
    window.dispatchEvent(new Event(SYNC_EVENT))
  })
  return running
}

export function startSync() {
  const resume = () => { if (!document.hidden) void sync() }
  window.addEventListener('online',resume)
  document.addEventListener('visibilitychange',resume)
  window.addEventListener('pageshow',resume)
  window.addEventListener('storage', e => {
    if (e.key !== 'mm.learner' && e.key !== null) return
    if (e.key === null || JSON.parse(e.oldValue || 'null')?.id !== getLearner()?.id) location.reload()
    else window.dispatchEvent(new Event(SYNC_EVENT))
  })
  window.setInterval(resume, 30000)
  resume()
}

/** A card identifies the learner. Only combine a local profile with explicit
 * confirmation, never by matching the nickname or class seat. */
export async function signIn(code: string, combine = false): Promise<Learner> {
  const before = getLearner()
  if (running) await running
  const res = await progressRequest('/api/signin', { code })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || !Array.isArray(body.answers) || !Number.isInteger(body.revision)) throw Error(body.error ?? 'Could not sign in. Check your signal.')
  const current = getLearner()
  if (current?.id !== before?.id) throw Error('Learner changed. Try again.')
  const same = current?.id === body.id
  const matchesSeat = !!current?.conflict && !current.signInCode && current.classCode === body.classCode && current.seat === body.seat
  if (!same && current && !matchesSeat && !localOnly(current) && unsent()) throw Error('Sync this learner’s work before changing accounts.')
  if (combine && (!current || (!localOnly(current) && !matchesSeat))) throw Error('Only local work can be added to a card.')
  const keep = same || combine
  const events = keep ? queued() : []
  if (combine) {
    // Old local builds trimmed the queue. Recover any retained answers that
    // have already fallen outside it, including multiple answers in one second.
    const counts = new Map<string,number>()
    const key = (a: Answer) => a.skill + ':' + a.at + ':' + a.ok
    for (const a of events) counts.set(key(a), (counts.get(key(a)) ?? 0) + 1)
    for (const a of getAnswers()) {
      const n = counts.get(key(a)) ?? 0
      if (n) counts.set(key(a),n-1)
      else events.push({event:newId(),...a})
    }
  }
  const local = keep ? localStudy() : undefined
  if (combine && local && body.study?.grade) delete local.grade
  const study = mergeStudy(body.study,local)
  const tests = mergeTests(body.tests, keep ? getTests() : undefined)
  const answers = recentAnswers([...body.answers,...events])
  const l: Learner = {id:body.id,nickname:body.nickname,classCode:body.classCode,seat:body.seat ?? undefined,
    className:body.className ?? undefined,signInCode:body.code,waiting:false,revision:body.revision,
    syncedAt:Date.now(),stage:study.grade?.stage ?? skillById(answers.at(-1)?.skill ?? '')?.stage ?? body.classStage}
  // Roll back partial local changes if the browser refuses a write.
  const values = new Map<string,unknown>([['mm.answers',answers],['mm.queue',events],['mm.tests',tests],
    ['mm.pendingTests',keep ? getTests() : {}],['mm.lessons',study.lessons ?? {}],['mm.review',study.review],['mm.weekly',study.weekly],
    ['mm.gradeChoice',study.grade ?? null],['mm.sentStudy',JSON.stringify(mergeStudy(body.study))],['mm.learner',l]])
  const old = Array.from(values.keys(), k => [k,localStorage.getItem(k)] as const)
  for (const [k,v] of values) if (!write(k,v)) {
    for (const [key,value] of old.reverse()) value === null ? localStorage.removeItem(key) : localStorage.setItem(key,value)
    throw Error('Free some space on this device, then try again.')
  }
  if (combine) saveHelper(readHelper(current?.id),l.id)
  if (!same) localStorage.removeItem('mm.learnTime')
  failed = false
  scheduleSync()
  return l
}
