import { Hono } from 'hono'
import { randomBytes } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { DB } from './db.js'
import { mergeTests } from '../src/lib/progression.js'
import { masteryBySkill, sizesFor } from '../src/lib/mastery.js'
import { skillById, SKILL_IDS } from '../src/lib/skills.js'
import { decodeAnswers } from '../src/lib/wire.js'
import { addAccountRoutes, ensureCode, isSaved, savedTests, type AccountOptions } from './accounts.js'

// Join codes avoid look-alike characters (0/O, 1/I/L) so kids can type them.
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const makeCode = () => Array.from(randomBytes(6), b => CODE_CHARS[b % CODE_CHARS.length]).join('')
const clean = (s: unknown, max: number) => (typeof s === 'string' ? s.trim().slice(0, max) : '')
const isId = (s: unknown): s is string => typeof s === 'string' && /^[a-f0-9]{24}$/.test(s)
const seatNo = (s: unknown) => { const n = Number(s); return Number.isInteger(n) && n >= 1 && n <= MAX_SEATS ? n : 0 }

export const MAX_SEATS = 60
/** Data with no activity for this long is deleted automatically (about 13 months, one school year plus a summer). */
export const RETENTION_MS = 400 * 24 * 3600 * 1000

/** bytes = the pack file and all its media; voiceBytes = the part of that which is voice clips (optional to download). */
export interface PackInfo { id: string; title: string; grade: string; week: number; skills: string[]; url: string; bytes: number; voiceBytes: number; assets: string[] }

/** Reads every pack once at startup. Size = pack file + its media, so families see the cost before downloading. */
export function loadPacks(dir: string): PackInfo[] {
  let files: string[] = []
  try { files = readdirSync(dir).filter(f => f.endsWith('.json')) } catch { return [] }
  return files.map(f => {
    const pack = JSON.parse(readFileSync(join(dir, f), 'utf8'))
    const assets: string[] = pack.assets ?? []
    const size = (url: string) => { try { return statSync(join(dir, url.replace(/^\/packs\//, ''))).size } catch { return 0 } }
    const assetBytes = assets.reduce((n, url) => n + size(url), 0)
    const voiceBytes = assets.filter(url => url.endsWith('.mp3')).reduce((n, url) => n + size(url), 0)
    return { id: pack.id, title: pack.title, grade: String(pack.grade ?? ''), week: pack.week, skills: pack.skills, url: `/packs/${f}`, bytes: statSync(join(dir, f)).size + assetBytes, voiceBytes, assets }
  }).sort((a, b) => (LEVEL[a.grade] ?? 99) - (LEVEL[b.grade] ?? 99) || a.week - b.week || a.id.localeCompare(b.id))
}

/** Pack `grade` values in learning order. */
const LEVEL: Record<string, number> = { prek1: 0, prek2: 1, k: 2, '1': 3, '2': 4, '3': 5, '4': 6, '5': 7, '6': 8, '7': 9, '8': 10, '9': 11, '10': 12, '11': 13, '12': 14 }

function deleteLearners(db: DB, where: string, ...args: (string | number)[]) {
  db.prepare(`DELETE FROM syncs WHERE learner_id IN (SELECT id FROM learners WHERE ${where})`).run(...args)
  db.prepare(`DELETE FROM email_tokens WHERE learner_id IN (SELECT id FROM learners WHERE ${where})`).run(...args)
  return db.prepare(`DELETE FROM learners WHERE ${where}`).run(...args).changes
}

/** Removes learners (and their answers) with no activity within the retention period, then old classes nobody uses. */
export function cleanup(db: DB, now = Date.now()) {
  const cutoff = now - RETENTION_MS
  deleteLearners(db, 'updated_at < ?', cutoff)
  // Home learners whose parent never clicked the confirmation link: drop after 7 days.
  deleteLearners(db, 'class_code IS NULL AND email_confirmed_at IS NULL AND updated_at < ?', now - 7 * 24 * 3600 * 1000)
  db.prepare('DELETE FROM email_tokens WHERE created_at < ?').run(now - 7 * 24 * 3600 * 1000)
  const old = db.prepare('SELECT code FROM classes WHERE created_at < ? AND code NOT IN (SELECT class_code FROM learners WHERE class_code IS NOT NULL)').all(cutoff) as { code: string }[]
  for (const { code } of old) {
    db.prepare('DELETE FROM seats WHERE class_code = ?').run(code)
    db.prepare('DELETE FROM classes WHERE code = ?').run(code)
  }
}

export function createApi(db: DB, packs: PackInfo[] = [], accounts: AccountOptions = { send: null }) {
  const api = new Hono()
  addAccountRoutes(api, db, accounts)
  const teacherClass = (code: string, key: string | undefined) => {
    const cls = db.prepare('SELECT code, name, grade, teacher_key FROM classes WHERE code = ?').get(code.toUpperCase()) as { code: string; name: string; grade: string | null; teacher_key: string } | undefined
    return cls && key && cls.teacher_key === key ? cls : null
  }
  const addSeats = (code: string, count: number) => {
    const max = (db.prepare('SELECT COALESCE(MAX(seat), 0) AS m FROM seats WHERE class_code = ?').get(code) as { m: number }).m
    const n = Math.max(0, Math.min(count, MAX_SEATS - max))
    const ins = db.prepare('INSERT INTO seats (class_code, seat) VALUES (?, ?)')
    for (let i = 1; i <= n; i++) ins.run(code, max + i)
    return n
  }

  api.get('/health', c => c.json({ ok: true }))
  api.get('/packs', c => c.json({ packs }))

  /** Teacher makes a class with numbered seats. Kids join with code + seat; only the teacher gets `teacherKey`. */
  api.post('/classes', async c => {
    const body = await c.req.json().catch(() => ({}))
    const name = clean(body.name, 60) || 'My class'
    const grade = clean(body.grade, 20) || null
    const code = makeCode()
    const teacherKey = randomBytes(18).toString('base64url')
    db.prepare('INSERT INTO classes (code, teacher_key, name, grade, created_at) VALUES (?, ?, ?, ?, ?)').run(code, teacherKey, name, grade, Date.now())
    addSeats(code, Math.min(Number(body.seats) || 30, MAX_SEATS))
    return c.json({ code, teacherKey, name, grade }, 201)
  })

  /** Kid's app checks a join code and seat before saving them. Says nothing about who sits there. */
  api.get('/classes/:code/exists', c => {
    const code = c.req.param('code').toUpperCase()
    const row = db.prepare('SELECT name, grade FROM classes WHERE code = ?').get(code) as { name: string; grade: string | null } | undefined
    if (!row) return c.json({ error: 'No class with that code' }, 404)
    const seat = seatNo(c.req.query('seat'))
    const s = seat ? db.prepare('SELECT consent_at FROM seats WHERE class_code = ? AND seat = ?').get(code, seat) as { consent_at: number | null } | undefined : undefined
    return c.json({ name: row.name, grade: row.grade, seat: s ? { consent: !!s.consent_at } : null })
  })

  /** Teacher's class page: one row per seat with consent status, nickname and mastery per skill. */
  api.get('/classes/:code', c => {
    const cls = teacherClass(c.req.param('code'), c.req.header('x-teacher-key'))
    if (!cls) return c.json({ error: 'Class not found or wrong teacher key' }, 404)
    const seats = db.prepare('SELECT seat, consent_at FROM seats WHERE class_code = ? ORDER BY seat').all(cls.code) as { seat: number; consent_at: number | null }[]
    const learners = db.prepare('SELECT id, nickname, seat, sign_in_code FROM learners WHERE class_code = ? ORDER BY updated_at').all(cls.code) as { id: string; nickname: string; seat: number; sign_in_code: string | null }[]
    const syncs = db.prepare('SELECT answers FROM syncs WHERE learner_id = ?')
    return c.json({
      name: cls.name,
      grade: cls.grade,
      seats: seats.map(s => {
        const here = learners.filter(l => l.seat === s.seat)
        const answers = here.flatMap(l => (syncs.all(l.id) as { answers: string }[]).flatMap(r => decodeAnswers(r.answers) ?? []))
        const latest = here.at(-1)
        const tests = latest && s.consent_at ? savedTests(db, latest.id) : {}
        const perfect = Object.fromEntries(Object.entries(tests).map(([id, forms]) => [id, forms.length]))
        return { seat: s.seat, perfect, consentAt: s.consent_at, nickname: here.at(-1)?.nickname ?? null, signInCode: s.consent_at ? here.at(-1)?.sign_in_code ?? null : null, mastery: masteryBySkill(answers, id => sizesFor(skillById(id)?.stage).test) }
      }),
    })
  })

  /** Teacher adds more seats. */
  api.post('/classes/:code/seats', async c => {
    const cls = teacherClass(c.req.param('code'), c.req.header('x-teacher-key'))
    if (!cls) return c.json({ error: 'Class not found or wrong teacher key' }, 404)
    const body = await c.req.json().catch(() => ({}))
    return c.json({ added: addSeats(cls.code, Math.min(Number(body.count) || 1, MAX_SEATS)) })
  })

  /**
   * Teacher marks a seat's signed consent form as received (consent: true), or withdrawn (false).
   * Withdrawing deletes everything stored for that seat at once.
   */
  api.patch('/classes/:code/seats/:seat', async c => {
    const cls = teacherClass(c.req.param('code'), c.req.header('x-teacher-key'))
    const seat = seatNo(c.req.param('seat'))
    if (!cls || !seat) return c.json({ error: 'Class or seat not found' }, 404)
    const body = await c.req.json().catch(() => ({}))
    if (body.consent === true) {
      db.prepare('UPDATE seats SET consent_at = COALESCE(consent_at, ?) WHERE class_code = ? AND seat = ?').run(Date.now(), cls.code, seat)
    } else {
      db.prepare('UPDATE seats SET consent_at = NULL WHERE class_code = ? AND seat = ?').run(cls.code, seat)
      deleteLearners(db, 'class_code = ? AND seat = ?', cls.code, seat)
    }
    return c.json({ seat, consent: body.consent === true })
  })

  /** Teacher deletes a class and every learner's data in it. */
  api.delete('/classes/:code', c => {
    const cls = teacherClass(c.req.param('code'), c.req.header('x-teacher-key'))
    if (!cls) return c.json({ error: 'Class not found or wrong teacher key' }, 404)
    deleteLearners(db, 'class_code = ?', cls.code)
    db.prepare('DELETE FROM seats WHERE class_code = ?').run(cls.code)
    db.prepare('DELETE FROM classes WHERE code = ?').run(cls.code)
    return c.json({ deleted: true })
  })

  /**
   * The app sends queued answers in one small batch. Accepted only with consent: a class seat whose signed
   * form the teacher has received, or a home learner whose parent confirmed their email. Otherwise the
   * answers stay queued on the phone (status 403, pending: true). The reply carries the sign-in code.
   * Body: { id, n: nickname, c?: class code, s?: seat, a: encoded answers (see src/lib/wire.ts), tests?: perfect forms by unit }
   */
  api.post('/sync', async c => {
    const body = await c.req.json().catch(() => null)
    if (!body || !isId(body.id)) return c.json({ error: 'learner id missing' }, 400)
    const nickname = clean(body.n, 30) || 'Learner'
    const now = Date.now()
    const code = clean(body.c, 12).toUpperCase()
    if (code) {
      const seat = seatNo(body.s)
      const row = seat ? db.prepare('SELECT consent_at FROM seats WHERE class_code = ? AND seat = ?').get(code, seat) as { consent_at: number | null } | undefined : undefined
      if (!row) return c.json({ error: 'Class or seat not found' }, 400)
      if (!row.consent_at) return c.json({ error: 'Waiting for the signed consent form', pending: true }, 403)
      db.prepare(`INSERT INTO learners (id, nickname, class_code, seat, updated_at) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET nickname = excluded.nickname, class_code = excluded.class_code, seat = excluded.seat, updated_at = excluded.updated_at`)
        .run(body.id, nickname, code, seat, now)
    } else {
      if (!isSaved(db, body.id)) return c.json({ error: 'Waiting for a parent to confirm by email', pending: true }, 403)
      db.prepare('UPDATE learners SET nickname = ?, updated_at = ? WHERE id = ?').run(nickname, now, body.id)
    }
    const decoded = decodeAnswers(body.a ?? '')
    if (!decoded) return c.json({ error: 'Bad answers' }, 400)
    const kept = decoded.filter(a => SKILL_IDS.has(a.skill)).length
    if (kept) db.prepare('INSERT INTO syncs (learner_id, answers, received_at) VALUES (?, ?, ?)').run(body.id, body.a, now)
    const tests = mergeTests(savedTests(db, body.id), body.tests)
    if (body.tests) db.prepare('UPDATE learners SET perfect_tests = ? WHERE id = ?').run(JSON.stringify(tests), body.id)
    return c.json({ ok: kept, tests, code: ensureCode(db, body.id) })
  })

  /** Right of access: everything the server holds about one child, in plain JSON. The learner id is the secret. */
  api.get('/learners/:id', c => {
    const id = c.req.param('id')
    if (!isId(id)) return c.json({ error: 'Not found' }, 404)
    const l = db.prepare('SELECT nickname, class_code, seat, updated_at FROM learners WHERE id = ?').get(id)
    if (!l) return c.json({ error: 'Nothing stored for this learner' }, 404)
    const answers = (db.prepare('SELECT answers FROM syncs WHERE learner_id = ?').all(id) as { answers: string }[]).flatMap(r => decodeAnswers(r.answers) ?? [])
    return c.json({ learner: l, answers, tests: savedTests(db, id) })
  })

  /** Right to erasure: deletes the child's data from the server at once. */
  api.delete('/learners/:id', c => {
    const id = c.req.param('id')
    if (!isId(id)) return c.json({ error: 'Not found' }, 404)
    return c.json({ deleted: deleteLearners(db, 'id = ?', id) > 0 })
  })

  return api
}
