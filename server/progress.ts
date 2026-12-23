import { randomBytes, createHash } from 'node:crypto'
import type { Hono } from 'hono'
import type { DB } from './db.js'
import { mergeTests } from '../src/lib/progression.js'
import { SKILL_IDS } from '../src/lib/skills.js'
import { decodeAnswers } from '../src/lib/wire.js'
import { BATCH_SIZE, mergeStudy, type Attempt } from '../src/lib/study.js'

export type ApiEnv = { Variables: { db: DB; notify?: () => Promise<void> } }
type Row = { id: string; class_code: string | null; seat: number | null; sign_in_code: string | null
  email_confirmed_at: number | null; perfect_tests: string | null; revision: number; study_state: string | null }

export const testsFor = (row: Pick<Row,'perfect_tests'>) => mergeTests(JSON.parse(row.perfect_tests || '{}'))
export const studyFor = (row: Pick<Row,'study_state'>) => mergeStudy(JSON.parse(row.study_state || '{}'))

export async function answersFor(db: DB, id: string, all = false) {
  const rows = await db.all<{ skill: string; at: string | number; ok: number; event_id: string }>(`
    SELECT * FROM (SELECT skill, at, ok, event_id,
      ROW_NUMBER() OVER (PARTITION BY skill ORDER BY at DESC, event_id DESC) AS pos
      FROM attempts WHERE learner_id = ?) a ${all ? '' : 'WHERE pos <= 30'} ORDER BY at,event_id`, id)
  return rows.map(r => ({ event: r.event_id, skill: r.skill, at: Number(r.at), ok: !!r.ok }))
}

const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export async function ensureCode(db: DB, id: string) {
  const code = Array.from(randomBytes(10), b => alphabet[b % alphabet.length]).join('')
  const row = await db.get<{sign_in_code: string}>('UPDATE learners SET sign_in_code=COALESCE(sign_in_code, ?) WHERE id=? RETURNING sign_in_code',code,id)
  return row?.sign_in_code
}

function parseAttempts(events: Attempt[] | undefined, legacy: string): Attempt[] | null {
  if (events === undefined) {
    const answers = decodeAnswers(legacy)
    if (!answers) return null
    const key = createHash('sha256').update(legacy).digest('hex')
    return answers.filter(a => SKILL_IDS.has(a.skill)).map((a,i) => ({...a, event: `batch-${key}-${i}`}))
  }
  if (!Array.isArray(events) || events.length > BATCH_SIZE ||
      events.some(a => !a || typeof a.event !== 'string' || !/^[a-f0-9]{24}$/.test(a.event) ||
        !SKILL_IDS.has(a.skill) || typeof a.ok !== 'boolean' || !Number.isSafeInteger(a.at) || a.at < 1 || a.at > 1e14) ||
      new Set(events.map(a => a.event)).size !== events.length) return null
  return events
}

export function addSync(api: Hono<ApiEnv>) {
  api.post('/sync', async c => {
    const db = c.get('db')
    const body = await c.req.json().catch(() => null)
    const id = body?.id
    if (typeof id !== 'string' || !/^[a-f0-9]{24}$/.test(id)) return c.json({ error: 'learner id missing' },400)
    const events = parseAttempts(body.events, body.a ?? '')
    if (!events) return c.json({ error: 'Bad answers' },400)
    const code = typeof body.c === 'string' ? body.c.trim().toUpperCase() : ''
    const seat = Number(body.s)
    const now = Date.now()
    const checking = body.checkConsent === true && events.length === 0 && !body.study && !body.tests
    const waiting = (error: string) => checking ? c.json({pending:true}) : c.json({error, pending:true},403)
    const conflict = () => c.json({ error: 'Use the sign-in card for this learner.' },409)
    // Serialize first enrollment with consent withdrawal. Never attach a second
    // device to an existing learner using the public class code and seat alone.
    if (code) {
      const s = Number.isInteger(seat) && seat > 0 && seat <= 60
        ? await db.get('SELECT consent_at FROM seats WHERE class_code=? AND seat=?' + db.lock,code,seat) : null
      if (!s) return c.json({ error: 'Class or seat not found' },400)
      if (!s.consent_at) return waiting('Waiting for the signed consent form')
    }
    const find = () => db.get<Row>('SELECT * FROM learners WHERE id=?' + db.lock,id)
    let row = await find()
    if (!row && code) {
      if (body.card || body.revision !== undefined || await db.get('SELECT 1 FROM learners WHERE class_code=? AND seat=?',code,seat)) return conflict()
      const name = typeof body.n === 'string' && body.n.trim() ? body.n.trim().slice(0,30) : 'Learner'
      await db.run('INSERT INTO learners (id,nickname,class_code,seat,updated_at) VALUES (?,?,?,?,?)',id,name,code,seat,now)
      row = await find()
    }
    if (!row || (!code && !row.email_confirmed_at)) return waiting('Waiting for a parent to confirm by email')
    if (row.class_code !== (code || null) || (code && row.seat !== seat) || (body.card && body.card !== row.sign_in_code)) return conflict()
    const card = row.sign_in_code ?? await ensureCode(db,id)
    if (checking) return c.json({ code:card, revision:row.revision })
    let inserted = 0
    if (events.length) {
      inserted = await db.run(`INSERT INTO attempts (learner_id,event_id,skill,ok,at) VALUES
        ${events.map(() => '(?,?,?,?,?)').join(',')} ON CONFLICT(learner_id,event_id) DO NOTHING`,
        ...events.flatMap(a => [id,a.event,a.skill,+a.ok,a.at]))
    }
    const before = testsFor(row), previous = studyFor(row)
    const tests = mergeTests(before,body.tests)
    const study = mergeStudy(previous,body.study)
    const changed = inserted > 0 || JSON.stringify(tests) !== JSON.stringify(before) || JSON.stringify(study) !== JSON.stringify(previous)
    const revision = row.revision + Number(changed)
    if (changed) await db.run('UPDATE learners SET perfect_tests=?,study_state=?,revision=?,updated_at=? WHERE id=?',
      JSON.stringify(tests),JSON.stringify(study),revision,now,id)
    // An empty poll can bring back another device's work. Unchanged polls
    // transfer no history and don't extend the data retention deadline.
    if (!body.events) return c.json({ ok: events.length, tests, code: card })
    const pull = body.revision !== row.revision || inserted !== events.length
    return c.json({ ok: events.length, revision, code: card, base: row.revision,
      ...(pull ? { answers: await answersFor(db,id) } : {}),
      ...(pull || body.tests ? { tests } : {}),
      ...(pull || body.study ? { study } : {}) })
  })
}
