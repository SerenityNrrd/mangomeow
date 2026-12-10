import { Hono } from 'hono'
import { randomBytes } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { DB } from './db.js'
import { masteryBySkill, type Answer } from '../src/lib/mastery.js'
import { SKILL_IDS } from '../src/lib/skills.js'
import { decodeAnswers } from '../src/lib/wire.js'

// Join codes avoid look-alike characters (0/O, 1/I/L) so kids can type them.
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const makeCode = () => Array.from(randomBytes(6), b => CODE_CHARS[b % CODE_CHARS.length]).join('')
const clean = (s: unknown, max: number) => (typeof s === 'string' ? s.trim().slice(0, max) : '')
const isId = (s: unknown): s is string => typeof s === 'string' && /^[a-f0-9]{24}$/.test(s)

/** Data with no activity for this long is deleted automatically (about 13 months, one school year plus a summer). */
export const RETENTION_MS = 400 * 24 * 3600 * 1000

export interface PackInfo { id: string; title: string; week: number; skills: string[]; url: string; bytes: number; assets: string[] }

/** Reads every pack once at startup. Size = pack file + its media, so families see the cost before downloading. */
export function loadPacks(dir: string): PackInfo[] {
  let files: string[] = []
  try { files = readdirSync(dir).filter(f => f.endsWith('.json')) } catch { return [] }
  return files.map(f => {
    const pack = JSON.parse(readFileSync(join(dir, f), 'utf8'))
    const assets: string[] = pack.assets ?? []
    const assetBytes = assets.reduce((n, url) => { try { return n + statSync(join(dir, url.replace(/^\/packs\//, ''))).size } catch { return n } }, 0)
    return { id: pack.id, title: pack.title, week: pack.week, skills: pack.skills, url: `/packs/${f}`, bytes: statSync(join(dir, f)).size + assetBytes, assets }
  }).sort((a, b) => a.week - b.week)
}

/** Removes learners (and their answers) with no activity within the retention period, then empty old classes. */
export function cleanup(db: DB, now = Date.now()) {
  const cutoff = now - RETENTION_MS
  db.prepare('DELETE FROM syncs WHERE learner_id IN (SELECT id FROM learners WHERE updated_at < ?)').run(cutoff)
  db.prepare('DELETE FROM learners WHERE updated_at < ?').run(cutoff)
  db.prepare('DELETE FROM classes WHERE created_at < ? AND code NOT IN (SELECT class_code FROM learners WHERE class_code IS NOT NULL)').run(cutoff)
}

function deleteLearner(db: DB, id: string) {
  db.prepare('DELETE FROM syncs WHERE learner_id = ?').run(id)
  return db.prepare('DELETE FROM learners WHERE id = ?').run(id).changes > 0
}

export function createApi(db: DB, packs: PackInfo[] = []) {
  const api = new Hono()
  const teacherClass = (code: string, key: string | undefined) => {
    const cls = db.prepare('SELECT code, name, teacher_key FROM classes WHERE code = ?').get(code.toUpperCase()) as { code: string; name: string; teacher_key: string } | undefined
    return cls && key && cls.teacher_key === key ? cls : null
  }

  api.get('/health', c => c.json({ ok: true }))
  api.get('/packs', c => c.json({ packs }))

  /** Teacher makes a class. Kids join with `code`; only the teacher gets `teacherKey`. */
  api.post('/classes', async c => {
    const body = await c.req.json().catch(() => ({}))
    const name = clean(body.name, 60) || 'My class'
    const code = makeCode()
    const teacherKey = randomBytes(18).toString('base64url')
    db.prepare('INSERT INTO classes (code, teacher_key, name, created_at) VALUES (?, ?, ?, ?)').run(code, teacherKey, name, Date.now())
    return c.json({ code, teacherKey, name }, 201)
  })

  /** Kid's app checks a join code before saving it. */
  api.get('/classes/:code/exists', c => {
    const row = db.prepare('SELECT name FROM classes WHERE code = ?').get(c.req.param('code').toUpperCase()) as { name: string } | undefined
    return row ? c.json({ name: row.name }) : c.json({ error: 'No class with that code' }, 404)
  })

  /** Teacher's class grid: mastery per learner per skill. Nicknames and percentages only. */
  api.get('/classes/:code', c => {
    const cls = teacherClass(c.req.param('code'), c.req.header('x-teacher-key'))
    if (!cls) return c.json({ error: 'Class not found or wrong teacher key' }, 404)
    const learners = db.prepare('SELECT id, nickname FROM learners WHERE class_code = ? ORDER BY nickname').all(cls.code) as { id: string; nickname: string }[]
    const syncs = db.prepare('SELECT answers FROM syncs WHERE learner_id = ?')
    return c.json({
      name: cls.name,
      learners: learners.map(l => {
        const answers = (syncs.all(l.id) as { answers: string }[]).flatMap(r => decodeAnswers(r.answers) ?? [])
        return { nickname: l.nickname, mastery: masteryBySkill(answers) }
      }),
    })
  })

  /** Teacher deletes a class and every learner's data in it. */
  api.delete('/classes/:code', c => {
    const cls = teacherClass(c.req.param('code'), c.req.header('x-teacher-key'))
    if (!cls) return c.json({ error: 'Class not found or wrong teacher key' }, 404)
    for (const { id } of db.prepare('SELECT id FROM learners WHERE class_code = ?').all(cls.code) as { id: string }[]) deleteLearner(db, id)
    db.prepare('DELETE FROM classes WHERE code = ?').run(cls.code)
    return c.json({ deleted: true })
  })

  /**
   * The app sends queued answers in one small batch. Only children in a class sync, and only after
   * a parent, guardian or teacher has agreed (consentAt). Children without a class keep everything on the phone.
   * Body: { id, n: nickname, c: class code, k: consent time (unix s), a: encoded answers (see src/lib/wire.ts) }
   */
  api.post('/sync', async c => {
    const body = await c.req.json().catch(() => null)
    if (!body || !isId(body.id)) return c.json({ error: 'learner id missing' }, 400)
    const classCode = clean(body.c, 12).toUpperCase()
    if (!classCode || !db.prepare('SELECT 1 FROM classes WHERE code = ?').get(classCode)) return c.json({ error: 'Only class members sync' }, 400)
    if (!Number.isFinite(body.k) || body.k <= 0) return c.json({ error: 'Consent missing' }, 400)
    const decoded = decodeAnswers(body.a ?? '')
    if (!decoded) return c.json({ error: 'Bad answers' }, 400)
    const answers: Answer[] = decoded.filter(a => SKILL_IDS.has(a.skill))
    const now = Date.now()
    db.prepare(`INSERT INTO learners (id, nickname, class_code, consent_at, updated_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET nickname = excluded.nickname, class_code = excluded.class_code, consent_at = excluded.consent_at, updated_at = excluded.updated_at`)
      .run(body.id, clean(body.n, 30) || 'Learner', classCode, Math.trunc(body.k), now)
    if (answers.length) db.prepare('INSERT INTO syncs (learner_id, answers, received_at) VALUES (?, ?, ?)').run(body.id, body.a, now)
    return c.json({ ok: answers.length })
  })

  /** Right of access: everything the server holds about one child, in plain JSON. The learner id is the secret. */
  api.get('/learners/:id', c => {
    const id = c.req.param('id')
    if (!isId(id)) return c.json({ error: 'Not found' }, 404)
    const l = db.prepare('SELECT nickname, class_code, consent_at, updated_at FROM learners WHERE id = ?').get(id)
    if (!l) return c.json({ error: 'Nothing stored for this learner' }, 404)
    const answers = (db.prepare('SELECT answers FROM syncs WHERE learner_id = ?').all(id) as { answers: string }[]).flatMap(r => decodeAnswers(r.answers) ?? [])
    return c.json({ learner: l, answers })
  })

  /** Right to erasure: deletes the child's data from the server at once. */
  api.delete('/learners/:id', c => {
    const id = c.req.param('id')
    if (!isId(id)) return c.json({ error: 'Not found' }, 404)
    return c.json({ deleted: deleteLearner(db, id) })
  })

  return api
}
