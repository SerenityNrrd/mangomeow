// Sign in on any device, and account recovery.
// - Every saved learner gets a short sign-in code, printed on a card with a QR code that opens /signin#CODE.
// - A learner is "saved" (and may store progress on the server) only with consent: their class seat has a
//   signed form the teacher marked received, or a parent confirmed their email on the confirmation page.
// - Parent emails are kept only as a peppered SHA-256 hash: we can match a typed email, never read one back.
import type { Hono } from 'hono'
import { createHash, randomBytes } from 'node:crypto'
import type { DB } from './db.js'
import { type SendMail, confirmationMessage, validAddress } from './mail.js'
import { STAGES } from '../src/lib/skills.js'
import { type ApiEnv, ensureCode, answersFor, testsFor, studyFor } from './progress.js'
export const CODE_LEN = 10
const TOKEN_MS = 7 * 24 * 3600 * 1000
export const normalizeCode = (s: unknown) => (typeof s === 'string' ? s.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[01IOL]/g, '') : '')
export const formatCode = (c: string) => `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`

async function pepper(db: DB) {
  await db.run("INSERT INTO meta (key,value) VALUES ('email_pepper',?) ON CONFLICT (key) DO NOTHING",randomBytes(32).toString('hex'))
  const row = await db.get<{ value: string }>("SELECT value FROM meta WHERE key='email_pepper'")
  return row!.value
}
export const hashEmail = (pep: string, email: string) => createHash('sha256').update(pep + ':' + email.trim().toLowerCase()).digest('hex')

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

export function addAccountRoutes(api: Hono<ApiEnv>, opts: AccountOptions) {
  const guard = limiter(10, 10 * 60 * 1000)
  const ip = (c: { req: { header: (n: string) => string | undefined } }) => c.req.header('x-forwarded-for')?.split(',')[0].trim() || c.req.header('x-real-ip') || 'local'
  // Never use a request's Host header to construct a private email link.
  const base = new URL(opts.publicUrl || 'https://mangomeowph.com').origin
  const mailbox = limiter(4, 10 * 60 * 1000)
  api.post('/email/status', c => c.json({ enabled: !!opts.send }))

  api.post('/learners/:id/email', async c => {
    const db = c.get('db')
    if (!opts.send) return c.json({ error: 'Email is not set up on this server yet' }, 503)
    if (!guard(ip(c))) return c.json({ error: 'Too many tries. Wait 10 minutes.' }, 429)
    const id = c.req.param('id')
    const body = await c.req.json().catch(() => null)
    const email = typeof body?.email === 'string' ? body.email.trim() : ''
    if (!/^[a-f0-9]{24}$/.test(id) || !validAddress(email) || body?.consent !== true)
      return c.json({ error: 'Check the email address and tick the box' }, 400)
    const hash = hashEmail(await pepper(db), email)
    if (!mailbox(hash)) return c.json({ error: 'Too many tries. Wait 10 minutes.' }, 429)
    const nickname = (typeof body.n === 'string' ? body.n.trim().slice(0, 30) : '') || 'Learner'
    const now = Date.now()
    const changed = await db.run(`INSERT INTO learners (id,nickname,updated_at) VALUES (?,?,?)
      ON CONFLICT(id) DO UPDATE SET nickname = excluded.nickname, updated_at = excluded.updated_at
      WHERE learners.class_code IS NULL AND learners.email_confirmed_at IS NULL`,id,nickname,now)
    if (!changed) return c.json({ error: 'This learner already has a sign-in card.' },409)
    const token = randomBytes(24).toString('base64url')
    // A corrected address immediately invalidates the link mailed to the old one.
    await db.run('DELETE FROM email_tokens WHERE learner_id=?', id)
    await db.run('INSERT INTO email_tokens (token,learner_id,email_hash,created_at) VALUES (?,?,?,?)', token,id,hash,now)
    const mail = confirmationMessage(`${base}/confirm#${token}`, body.lang === 'fil')
    c.set('notify', () => opts.send!(email,mail.subject,mail.text))
    return c.json({ sent: true })
  })

  // Opening a link (including a mail scanner's preview) never grants consent.
  api.post('/confirm', async c => {
    const db = c.get('db')
    const body = await c.req.json().catch(() => null)
    const token = body?.token
    const expired = () => c.json({ error: 'This link has expired. Ask for a new one in the app.' }, 404)
    if (typeof token !== 'string' || !/^[a-zA-Z0-9_-]{32}$/.test(token)) return expired()
    const t = await db.get<{ learner_id: string; email_hash: string; nickname: string }>(
      `SELECT t.learner_id, t.email_hash, l.nickname FROM email_tokens t JOIN learners l ON l.id=t.learner_id
       WHERE t.token=? AND t.created_at>=? AND l.class_code IS NULL AND l.email_confirmed_at IS NULL`,
      token, Date.now() - TOKEN_MS)
    if (!t) return expired()
    if (body.preview === true) return c.json({ nickname: t.nickname })
    if (body.consent !== true) return c.json({ error: 'The parent or guardian needs to tick the box.' },400)
    // Lock in the same order as a resend. Only the winning transaction may consume this token.
    await db.get('SELECT id FROM learners WHERE id=?' + db.lock,t.learner_id)
    if (!await db.run('DELETE FROM email_tokens WHERE token=? AND learner_id=?',token,t.learner_id)) return expired()
    const now = Date.now()
    if (!await db.run(`UPDATE learners SET email_hash=?,email_confirmed_at=?,updated_at=?
      WHERE id=? AND class_code IS NULL AND email_confirmed_at IS NULL`,t.email_hash,now,now,t.learner_id)) return expired()
    await db.run('DELETE FROM email_tokens WHERE learner_id=?', t.learner_id)
    const code = await ensureCode(db, t.learner_id)
    return c.json({ nickname: t.nickname, code })
  })


  /** Sign in on a new phone with the code (typed, or from the card's QR code). Returns the progress to restore. */
  api.post('/signin', async c => {
    const db = c.get('db')
    if (!guard(ip(c))) return c.json({ error: 'Too many tries. Wait 10 minutes.' }, 429)
    const body = await c.req.json().catch(() => ({}))
    const code = normalizeCode(body.code)
    const l = code.length === CODE_LEN ? await db.get<{
      id: string; nickname: string; class_code: string | null; seat: number | null; class_name: string | null
      class_grade: string | null; revision: number; perfect_tests: string | null; study_state: string | null
    }>(`SELECT l.*, c.name AS class_name, c.grade AS class_grade FROM learners l
      LEFT JOIN classes c ON c.code=l.class_code
      LEFT JOIN seats s ON s.class_code=l.class_code AND s.seat=l.seat
      WHERE l.sign_in_code=? AND (l.email_confirmed_at IS NOT NULL OR s.consent_at IS NOT NULL)`,code) : undefined
    if (!l) return c.json({ error: 'That code was not found. Check each letter and number.' }, 404)
    const answers = await answersFor(db,l.id)
    const classStage = STAGES.find(s => s.title === (l.class_grade === 'Kinder' ? 'Kindergarten' : l.class_grade))?.id
    return c.json({ id: l.id, nickname: l.nickname, classStage, classCode: l.class_code, seat: l.seat, className: l.class_name, code, answers, tests: testsFor(l), study: studyFor(l), revision: l.revision })
  })

  /** Lost card: the parent types their email and gets the sign-in links. Same answer whether or not it matches. */
  api.post('/recover', async c => {
    const db = c.get('db')
    if (!opts.send) return c.json({ error: 'Email is not set up on this server yet' }, 503)
    if (!guard(ip(c))) return c.json({ error: 'Too many tries. Wait 10 minutes.' }, 429)
    const body = await c.req.json().catch(() => ({}))
    const email = typeof body?.email === 'string' ? body.email.trim() : ''
    if (!validAddress(email)) return c.json({ error: 'Check the email address' }, 400)
    const hash = hashEmail(await pepper(db),email)
    if (!mailbox(hash)) return c.json({ error: 'Too many tries. Wait 10 minutes.' },429)
    const kids = await db.all('SELECT nickname, sign_in_code FROM learners WHERE email_hash = ? AND email_confirmed_at IS NOT NULL AND sign_in_code IS NOT NULL',hash) as { nickname: string; sign_in_code: string }[]
    if (kids.length) {
      const fil = body.lang === 'fil'
      const greeting = fil ? 'Gamitin ang code sa app o buksan ang link sa website.' : 'Use the code in the Android app or open the link on the website.'
      const warning = fil ? 'Huwag ibahagi ang mga code. Kung hindi mo ito hiniling, huwag pansinin ang mensaheng ito.' : 'Keep these codes private. If you didn’t request this email, ignore it.'
      c.set('notify', () => opts.send!(email, fil ? 'Mga code sa pag-sign in sa MangoMeow' : 'Your MangoMeow sign-in links',
        greeting + '\n\n' + kids.map(k => {
          const name = k.nickname.replace(/[^\p{L}\p{N} '-]/gu, ' ')
          return `${name} · ${formatCode(k.sign_in_code)}\n${base}/signin#${k.sign_in_code}`
        }).join('\n\n') + '\n\n' + warning + '\n\nMangoMeow PH'))
    }
    return c.json({ sent: true })
  })
}
