import { Hono } from 'hono'
import { randomBytes } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { DB } from './db.js'
import { masteryBySkill, type Answer } from '../src/lib/mastery.js'
import { SKILL_IDS } from '../src/lib/skills.js'

const MAX_BATCH = 500
// Join codes avoid look-alike characters (0/O, 1/I/L) so kids can type them.
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const makeCode = () => Array.from(randomBytes(6), b => CODE_CHARS[b % CODE_CHARS.length]).join('')
const clean = (s: unknown, max: number) => (typeof s === 'string' ? s.trim().slice(0, max) : '')
const isId = (s: unknown): s is string => typeof s === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(s)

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

export function createApi(db: DB, packs: PackInfo[] = []) {
  const api = new Hono()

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

  /** Teacher's class grid: mastery per learner per skill. */
  api.get('/classes/:code', c => {
    const code = c.req.param('code').toUpperCase()
    const cls = db.prepare('SELECT name, teacher_key FROM classes WHERE code = ?').get(code) as { name: string; teacher_key: string } | undefined
    if (!cls || cls.teacher_key !== c.req.header('x-teacher-key')) return c.json({ error: 'Class not found or wrong teacher key' }, 404)
    const learners = db.prepare('SELECT id, nickname FROM learners WHERE class_code = ? ORDER BY nickname').all(code) as { id: string; nickname: string }[]
    const syncs = db.prepare('SELECT answers FROM syncs WHERE learner_id = ?')
    return c.json({
      name: cls.name,
      learners: learners.map(l => {
        const answers = (syncs.all(l.id) as { answers: string }[]).flatMap(r => JSON.parse(r.answers) as Answer[])
        return { nickname: l.nickname, mastery: masteryBySkill(answers) }
      }),
    })
  })

  /** The app sends its queued answers in one batch whenever it is online. */
  api.post('/sync', async c => {
    const body = await c.req.json().catch(() => null)
    if (!body || !isId(body.learnerId)) return c.json({ error: 'learnerId missing' }, 400)
    const nickname = clean(body.nickname, 30) || 'Learner'
    let classCode: string | null = clean(body.classCode, 12).toUpperCase() || null
    if (classCode && !db.prepare('SELECT 1 FROM classes WHERE code = ?').get(classCode)) classCode = null
    const raw: unknown[] = Array.isArray(body.answers) ? body.answers.slice(0, MAX_BATCH) : []
    const answers: Answer[] = raw
      .filter((a): a is Answer => !!a && typeof a === 'object' && SKILL_IDS.has((a as Answer).skill) && typeof (a as Answer).ok === 'boolean' && Number.isFinite((a as Answer).at))
      .map(a => ({ skill: a.skill, ok: a.ok, at: Math.trunc(a.at) }))
    const now = Date.now()
    db.prepare(`INSERT INTO learners (id, nickname, class_code, updated_at) VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET nickname = excluded.nickname, class_code = excluded.class_code, updated_at = excluded.updated_at`)
      .run(body.learnerId, nickname, classCode, now)
    if (answers.length) db.prepare('INSERT INTO syncs (learner_id, answers, received_at) VALUES (?, ?, ?)').run(body.learnerId, JSON.stringify(answers), now)
    return c.json({ saved: answers.length, classCode })
  })

  return api
}
