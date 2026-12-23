// Sign in on any device, and account recovery.
// - Every saved learner gets a short sign-in code, printed on a card with a QR code that opens /signin#CODE.
// - A learner is "saved" (and may store progress on the server) only with consent: their class seat has a
//   signed form the teacher marked received, or a parent confirmed their email by clicking a link.
// - Parent emails are kept only as a peppered SHA-256 hash: we can match a typed email, never read one back.
import type { Hono } from 'hono'
import { createHash, randomBytes } from 'node:crypto'
import type { DB } from './db.js'
import type { SendMail } from './mail.js'
import { STAGES } from '../src/lib/skills.js'
import { mergeTests } from '../src/lib/progression.js'
import { decodeAnswers } from '../src/lib/wire.js'

export function savedTests(db: DB, id: string) {
  const row = db.prepare('SELECT perfect_tests FROM learners WHERE id = ?').get(id) as { perfect_tests: string | null } | undefined
  return mergeTests(row?.perfect_tests ? JSON.parse(row.perfect_tests) : {})
}

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const CODE_LEN = 10
const TOKEN_MS = 7 * 24 * 3600 * 1000
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/

export const normalizeCode = (s: unknown) => (typeof s === 'string' ? s.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[01IOL]/g, '') : '')
export const formatCode = (c: string) => `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`

export function pepper(db: DB): string {
  const row = db.prepare("SELECT value FROM meta WHERE key = 'email_pepper'").get() as { value: string } | undefined
  if (row) return row.value
  const value = randomBytes(32).toString('hex')
  db.prepare("INSERT INTO meta (key, value) VALUES ('email_pepper', ?)").run(value)
  return value
}
export const hashEmail = (pep: string, email: string) => createHash('sha256').update(pep + ':' + email.trim().toLowerCase()).digest('hex')

/** Gives a learner a sign-in code if they don't have one yet. */
export function ensureCode(db: DB, learnerId: string): string {
  const row = db.prepare('SELECT sign_in_code FROM learners WHERE id = ?').get(learnerId) as { sign_in_code: string | null } | undefined
  if (row?.sign_in_code) return row.sign_in_code
  for (;;) {
    const code = Array.from(randomBytes(CODE_LEN), b => CODE_CHARS[b % CODE_CHARS.length]).join('')
    try { db.prepare('UPDATE learners SET sign_in_code = ? WHERE id = ?').run(code, learnerId); return code } catch { /* rare clash: try again */ }
  }
}

/** True if this learner may keep progress on the server. */
export function isSaved(db: DB, learnerId: string): boolean {
  const l = db.prepare(`SELECT l.email_confirmed_at AS e, s.consent_at AS s FROM learners l
    LEFT JOIN seats s ON s.class_code = l.class_code AND s.seat = l.seat WHERE l.id = ?`).get(learnerId) as { e: number | null; s: number | null } | undefined
  return !!(l && (l.e || l.s))
}

/** Small in-memory limit per network address, to stop guessing sign-in codes. Addresses are never stored. */
function limiter(max: number, windowMs: number) {
  const hits = new Map<string, { n: number; until: number }>()
  return (key: string) => {
    const now = Date.now()
    const h = hits.get(key)
    if (!h || h.until < now) { hits.set(key, { n: 1, until: now + windowMs }); if (hits.size > 10000) hits.clear(); return true }
    return ++h.n <= max
  }
}

export interface AccountOptions { send: SendMail | null; publicUrl?: string }

export function addAccountRoutes(api: Hono, db: DB, opts: AccountOptions) {
  const pep = pepper(db)
  const guard = limiter(10, 10 * 60 * 1000)
  const ip = (c: { req: { header: (n: string) => string | undefined } }) => c.req.header('x-forwarded-for')?.split(',')[0].trim() || c.req.header('x-real-ip') || 'local'
  const base = (url: string) => opts.publicUrl ?? new URL(url).origin

  /** Parent saves a home learner's progress: we email a confirmation link. Clicking it is the parent's consent. */
  api.post('/learners/:id/email', async c => {
    if (!opts.send) return c.json({ error: 'Email is not set up on this server yet' }, 503)
    if (!guard(ip(c))) return c.json({ error: 'Too many tries. Wait 10 minutes.' }, 429)
    const id = c.req.param('id')
    const body = await c.req.json().catch(() => ({}))
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    if (!/^[a-f0-9]{24}$/.test(id) || !EMAIL_RE.test(email) || body.consent !== true) return c.json({ error: 'Check the email address and tick the box' }, 400)
    const nickname = (typeof body.n === 'string' ? body.n.trim().slice(0, 30) : '') || 'Learner'
    db.prepare(`INSERT INTO learners (id, nickname, updated_at) VALUES (?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET nickname = excluded.nickname, updated_at = excluded.updated_at`).run(id, nickname, Date.now())
    const token = randomBytes(24).toString('base64url')
    db.prepare('INSERT INTO email_tokens (token, learner_id, email_hash, created_at) VALUES (?, ?, ?, ?)').run(token, id, hashEmail(pep, email), Date.now())
    await opts.send(email, `Confirm MangoMeow for ${nickname}`,
      `Hello,\n\nSomeone asked to save ${nickname}'s MangoMeow progress so they can sign in on any phone.\n\n` +
      `If you are ${nickname}'s parent or guardian and you agree, open this link:\n${base(c.req.url)}/confirm#${token}\n\n` +
      `We keep only your nickname-linked progress (the skill, right or wrong, and when). We store this email address only in scrambled form, ` +
      `so we can send sign-in links if the card is lost. We never send anything else. If this wasn't you, ignore this email and nothing is saved.\n\nMangoMeow`)
    return c.json({ sent: true })
  })

  api.post('/confirm', async c => {
    const body = await c.req.json().catch(() => ({}))
    const t = db.prepare('SELECT learner_id, email_hash, created_at FROM email_tokens WHERE token = ?').get(String(body.token ?? '')) as { learner_id: string; email_hash: string; created_at: number } | undefined
    if (!t || Date.now() - t.created_at > TOKEN_MS) return c.json({ error: 'This link has expired. Ask for a new one in the app.' }, 404)
    db.prepare('UPDATE learners SET email_hash = ?, email_confirmed_at = ?, updated_at = ? WHERE id = ?').run(t.email_hash, Date.now(), Date.now(), t.learner_id)
    db.prepare('DELETE FROM email_tokens WHERE token = ?').run(String(body.token))
    const l = db.prepare('SELECT nickname FROM learners WHERE id = ?').get(t.learner_id) as { nickname: string } | undefined
    if (!l) return c.json({ error: 'This learner was deleted.' }, 404)
    ensureCode(db, t.learner_id)
    return c.json({ nickname: l.nickname })
  })

  /** Sign in on a new phone with the code (typed, or from the card's QR code). Returns the progress to restore. */
  api.post('/signin', async c => {
    if (!guard(ip(c))) return c.json({ error: 'Too many tries. Wait 10 minutes.' }, 429)
    const body = await c.req.json().catch(() => ({}))
    const code = normalizeCode(body.code)
    const l = code.length === CODE_LEN ? db.prepare(`SELECT l.id, l.nickname, l.class_code, l.seat, c.name AS class_name, c.grade AS class_grade FROM learners l
      LEFT JOIN classes c ON c.code = l.class_code WHERE l.sign_in_code = ?`).get(code) as { id: string; nickname: string; class_code: string | null; seat: number | null; class_name: string | null; class_grade: string | null } | undefined : undefined
    if (!l || !isSaved(db, l.id)) return c.json({ error: 'That code was not found. Check each letter and number.' }, 404)
    const answers = (db.prepare('SELECT answers FROM syncs WHERE learner_id = ?').all(l.id) as { answers: string }[]).flatMap(r => decodeAnswers(r.answers) ?? [])
    const classStage = STAGES.find(s => s.title === (l.class_grade === 'Kinder' ? 'Kindergarten' : l.class_grade))?.id
    return c.json({ id: l.id, nickname: l.nickname, classStage, classCode: l.class_code, seat: l.seat, className: l.class_name, code, answers, tests: savedTests(db, l.id) })
  })

  /** Lost card: the parent types their email and gets the sign-in links. Same answer whether or not it matches. */
  api.post('/recover', async c => {
    if (!opts.send) return c.json({ error: 'Email is not set up on this server yet' }, 503)
    if (!guard(ip(c))) return c.json({ error: 'Too many tries. Wait 10 minutes.' }, 429)
    const body = await c.req.json().catch(() => ({}))
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    if (!EMAIL_RE.test(email)) return c.json({ error: 'Check the email address' }, 400)
    const kids = db.prepare('SELECT nickname, sign_in_code FROM learners WHERE email_hash = ? AND email_confirmed_at IS NOT NULL AND sign_in_code IS NOT NULL')
      .all(hashEmail(pep, email)) as { nickname: string; sign_in_code: string }[]
    if (kids.length) {
      const b = base(c.req.url)
      await opts.send(email, 'Your MangoMeow sign-in links',
        `Hello,\n\nOpen a link on the phone your child will use, and their progress comes back:\n\n` +
        kids.map(k => `${k.nickname}: ${b}/signin#${k.sign_in_code}  (code ${formatCode(k.sign_in_code)})`).join('\n') +
        `\n\nIf you didn't ask for this, you can ignore it.\n\nMangoMeow`)
    }
    return c.json({ sent: true })
  })
}
