import { Hono } from 'hono'
import { randomBytes } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { transaction, type DB, type Database } from './db.js'
import { bodyLimit } from 'hono/body-limit'
import { lessonProgress, mergeLessons, mergeTests } from '../src/lib/progression.js'
import { recentAccuracy } from '../src/lib/course-progress.js'
import { addAccountRoutes, type AccountOptions } from './accounts.js'
import { type ApiEnv, addSync, answersFor, testsFor, studyFor } from './progress.js'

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

async function deleteLearners(db: DB, where: string, ...args: (string | number)[]) {
  await db.run(`DELETE FROM email_tokens WHERE learner_id IN (SELECT id FROM learners WHERE ${where})`,...args)
  // Attempts are removed by the learner foreign key.
  return db.run(`DELETE FROM learners WHERE ${where}`,...args)
}

export function cleanup(database: Database, now = Date.now()) {
  return transaction(database,async db => {
    const cutoff = now - RETENTION_MS
    await deleteLearners(db,'updated_at < ?',cutoff)
    await deleteLearners(db,'class_code IS NULL AND email_confirmed_at IS NULL AND updated_at < ?',now - 7 * 86400000)
    await db.run('DELETE FROM email_tokens WHERE created_at < ?',now - 7 * 86400000)
    const old = await db.all<{code: string}>('SELECT code FROM classes WHERE created_at < ? AND code NOT IN (SELECT class_code FROM learners WHERE class_code IS NOT NULL)' + db.lock,cutoff)
    for (const { code } of old) {
      await db.run('DELETE FROM seats WHERE class_code=?',code)
      await db.run('DELETE FROM classes WHERE code=?',code)
    }
  })
}

async function teacherClass(db: DB, code: string, key: string | undefined) {
  const cls = await db.get<{ code: string; name: string; grade: string | null; teacher_key: string }>(
    'SELECT code,name,grade,teacher_key FROM classes WHERE code=?' + db.lock,code.toUpperCase())
  return cls && key && cls.teacher_key === key ? cls : null
}
async function addSeats(db: DB, code: string, count: number) {
  const max = (await db.get<{m:number}>('SELECT COALESCE(MAX(seat),0) AS m FROM seats WHERE class_code=?',code))!.m
  const n = Math.max(0,Math.min(Math.floor(count),MAX_SEATS-max))
  if (n) await db.run('INSERT INTO seats (class_code,seat) VALUES ' + Array(n).fill('(?,?)').join(','),
    ...Array.from({length:n},(_,i) => [code,max+i+1]).flat())
  return n
}

export function createApi(database: Database, packs: PackInfo[] = [], accounts: AccountOptions = { send: null }) {
  const api = new Hono<ApiEnv>()
  api.get('/packs', c => c.json({ packs }))
  api.use('*',bodyLimit({maxSize: 512 * 1024}))
  api.use('*',async (c,next) => {
    c.header('Cache-Control','no-store')
    if (['POST','PATCH'].includes(c.req.method)) await c.req.text()
    await transaction(database,async db => {
      c.set('db', db)
      await next()
      if (c.error) throw c.error
    })
    // Commit before sending mail or waiting for a remote mail server.
    try { await c.get('notify')?.() } catch {
      // SMTP diagnostics can contain the recipient. Never surface them or disclose a recovery match.
      console.error('MangoMeow account email delivery failed')
      if (!c.req.path.endsWith('/recover')) c.res = c.json({error: 'Email delivery failed. Try again later.'},503)
    }
  })
  api.get('/health', async c => {
    await c.get('db').get('SELECT 1 FROM learners LIMIT 1')
    return c.json({ok:true})
  })
  addAccountRoutes(api, accounts)
  addSync(api)

  api.post('/classes', async c => {
    const db = c.get('db')
    const body = await c.req.json().catch(() => ({}))
    const name = clean(body.name,60) || 'My class', grade = clean(body.grade,20) || null
    const code = makeCode(), teacherKey = randomBytes(18).toString('base64url')
    await db.run('INSERT INTO classes (code,teacher_key,name,grade,created_at) VALUES (?,?,?,?,?)',code,teacherKey,name,grade,Date.now())
    await addSeats(db,code,Number(body.seats) || 30)
    return c.json({code,teacherKey,name,grade},201)
  })

  api.get('/classes/:code/exists', async c => {
    const db = c.get('db'), code = c.req.param('code').toUpperCase()
    const row = await db.get('SELECT name,grade FROM classes WHERE code=?',code)
    if (!row) return c.json({ error: 'No class with that code' },404)
    const seat = seatNo(c.req.query('seat'))
    const s = seat ? await db.get('SELECT consent_at FROM seats WHERE class_code=? AND seat=?',code,seat) : undefined
    return c.json({ name: row.name, grade: row.grade, seat: s ? { consent: !!s.consent_at } : null })
  })

  api.get('/classes/:code', async c => {
    const db = c.get('db')
    const cls = await teacherClass(db,c.req.param('code'),c.req.header('x-teacher-key'))
    if (!cls) return c.json({ error:'Class not found or wrong teacher key' },404)
    const seats = await db.all<{seat:number;consent_at:number|null}>('SELECT seat,consent_at FROM seats WHERE class_code=? ORDER BY seat',cls.code)
    const learners = await db.all<{id:string;nickname:string;seat:number;sign_in_code:string|null;perfect_tests:string|null;study_state:string|null}>(
      'SELECT id,nickname,seat,sign_in_code,perfect_tests,study_state FROM learners WHERE class_code=? ORDER BY updated_at',cls.code)
    const rows = await db.all<{seat:number;skill:string;ok:number;at:number}>(`SELECT * FROM (
      SELECT l.seat,a.skill,a.ok,a.at,a.event_id,ROW_NUMBER() OVER (PARTITION BY l.seat,a.skill ORDER BY a.at DESC,a.event_id DESC) AS pos
      FROM attempts a JOIN learners l ON a.learner_id=l.id WHERE l.class_code=?) r WHERE pos<=30 ORDER BY at,event_id`,cls.code)
    return c.json({name: cls.name,grade: cls.grade,seats: seats.map(s => {
      const here = s.consent_at ? learners.filter(l => l.seat === s.seat) : []
      const latest = here.at(-1)
      const answers = here.length ? rows.filter(a => a.seat === s.seat).map(a => ({skill:a.skill,at:Number(a.at),ok:!!a.ok})) : []
      const tests = mergeTests(...here.map(testsFor))
      const steps = lessonProgress(tests, mergeLessons(...here.map(l => studyFor(l).lessons)))
      const completed = Object.keys(steps).filter(id => steps[id] === 'passed')
      const perfect = Object.fromEntries(Object.entries(tests).map(([id,forms]) => [id,forms.length]))
      return {seat:s.seat,perfect,completed,consentAt:s.consent_at ? Number(s.consent_at) : null,nickname:latest?.nickname ?? null,
        signInCode:latest?.sign_in_code ?? null,mastery:recentAccuracy(answers)}
    })})
  })

  api.post('/classes/:code/seats', async c => {
    const db = c.get('db')
    const cls = await teacherClass(db,c.req.param('code'),c.req.header('x-teacher-key'))
    if (!cls) return c.json({ error:'Class not found or wrong teacher key' },404)
    const body = await c.req.json().catch(() => ({}))
    return c.json({added:await addSeats(db,cls.code,Number(body.count) || 1)})
  })

  api.patch('/classes/:code/seats/:seat', async c => {
    const db = c.get('db')
    const cls = await teacherClass(db,c.req.param('code'),c.req.header('x-teacher-key'))
    const seat = seatNo(c.req.param('seat'))
    if (!cls || !seat) return c.json({error:'Class or seat not found'},404)
    const body = await c.req.json().catch(() => ({}))
    if (typeof body.consent !== 'boolean') return c.json({error:'Consent decision missing'},400)
    if (body.consent) await db.run('UPDATE seats SET consent_at=COALESCE(consent_at,?) WHERE class_code=? AND seat=?',Date.now(),cls.code,seat)
    else {
      await db.run('UPDATE seats SET consent_at=NULL WHERE class_code=? AND seat=?',cls.code,seat)
      await deleteLearners(db,'class_code=? AND seat=?',cls.code,seat)
    }
    return c.json({seat,consent:body.consent})
  })

  api.delete('/classes/:code', async c => {
    const db = c.get('db')
    const cls = await teacherClass(db,c.req.param('code'),c.req.header('x-teacher-key'))
    if (!cls) return c.json({error:'Class not found or wrong teacher key'},404)
    await db.run('DELETE FROM seats WHERE class_code=?',cls.code)
    await deleteLearners(db,'class_code=?',cls.code)
    await db.run('DELETE FROM classes WHERE code=?',cls.code)
    return c.json({deleted:true})
  })

  api.get('/learners/:id', async c => {
    const db = c.get('db'), id = c.req.param('id')
    if (!isId(id)) return c.json({error:'Not found'},404)
    const l = await db.get<{nickname:string;class_code:string|null;seat:number|null;updated_at:number;perfect_tests:string|null;study_state:string|null}>(
      'SELECT nickname,class_code,seat,updated_at,perfect_tests,study_state FROM learners WHERE id=?',id)
    if (!l) return c.json({error:'Nothing stored for this learner'},404)
    return c.json({learner:{nickname:l.nickname,class_code:l.class_code,seat:l.seat,updated_at:Number(l.updated_at)},
      answers:await answersFor(db,id,true),tests:testsFor(l),study:studyFor(l)})
  })
  api.delete('/learners/:id', async c => {
    const id = c.req.param('id')
    if (!isId(id)) return c.json({error:'Not found'},404)
    return c.json({deleted:(await deleteLearners(c.get('db'),'id=?',id))>0})
  })
  return api
}
