import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createMailer } from './mail.js'
import { openDb } from './db.js'
import { createApi } from './app.js'
import { encodeAnswers } from '../src/lib/wire.js'

const post = (body: unknown, key?: string, method = 'POST') => ({
  method, body: JSON.stringify(body), headers: { 'content-type': 'application/json', ...(key ? { 'x-teacher-key': key } : {}) },
})
const ID = 'b1b2c3d4e5f6a1b2c3d4e5f6'
const answers = encodeAnswers([{ skill: 'cvc-a', ok: true, at: 1_765_400_000_000 }, { skill: 'cvc-a', ok: false, at: 1_765_400_009_000 }])

function setup() {
  const mail: { to: string; text: string }[] = []
  const db = openDb(':memory:')
  const api = createApi(db, [], { send: async (to, _s, text) => { mail.push({ to, text }) }, publicUrl: 'https://mangomeow.test' })
  return { db, api, mail }
}

test('class learner gets a sign-in code and can sign in on a new phone', async () => {
  const { api } = setup()
  const made = await (await api.request('/classes', post({ name: 'Sampaguita', seats: 2 }))).json()
  await api.request(`/classes/${made.code}/seats/1`, post({ consent: true }, made.teacherKey, 'PATCH'))
  const synced = await (await api.request('/sync', post({ id: ID, n: 'Ana', c: made.code, s: 1, a: answers }))).json()
  assert.match(synced.code, /^[A-Z2-9]{10}$/)

  const grid = await (await api.request(`/classes/${made.code}`, { headers: { 'x-teacher-key': made.teacherKey } })).json()
  assert.equal(grid.seats[0].signInCode, synced.code)

  const typed = `${synced.code.slice(0, 4).toLowerCase()}-${synced.code.slice(4, 8)} ${synced.code.slice(8)}`
  const back = await (await api.request('/signin', post({ code: typed }))).json()
  assert.equal(back.id, ID)
  assert.equal(back.nickname, 'Ana')
  assert.equal(back.seat, 1)
  assert.equal(back.className, 'Sampaguita')
  assert.equal(back.answers.length, 2)

  assert.equal((await api.request('/signin', post({ code: 'AAAA-BBBB-CC' }))).status, 404)
})

test('a new card restores its class grade before the first scored answer', async () => {
  for (const [grade, stage] of [['Pre-K1', 'prek1'], ['Kinder', 'k'], ['Grade 12', 'g12']]) {
    const { api } = setup()
    const made = await (await api.request('/classes', post({ name: 'Test class', grade, seats: 1 }))).json()
    await api.request(`/classes/${made.code}/seats/1`, post({ consent: true }, made.teacherKey, 'PATCH'))
    const { code } = await (await api.request('/sync', post({ id: ID, n: 'Test', c: made.code, s: 1, a: '' }))).json()
    const learner = await (await api.request('/signin', post({ code }))).json()
    assert.deepEqual(learner.answers, [])
    assert.equal(learner.classStage, stage)
  }
})

test('home learner: parent confirms by email, then can sync, sign in and recover by email', async () => {
  const { api, mail, db } = setup()
  assert.deepEqual(await (await api.request('/email/status', post({}))).json(), { enabled: true })
  // Before the parent confirms, nothing is accepted.
  assert.equal((await api.request('/sync', post({ id: ID, n: 'Biboy', a: answers }))).status, 403)
  assert.equal((await api.request(`/learners/${ID}/email`, post({ email: 'mama@example.com', n: 'Biboy' }))).status, 400) // no consent tick
  assert.equal((await api.request(`/learners/${ID}/email`, post({ email: 'Mama@Example.com ', n: 'Biboy', consent: true }))).status, 200)
  const token = /confirm#(\S+)/.exec(mail[0].text)![1]
  assert.equal(mail[0].to, 'Mama@Example.com')
  assert.equal((await api.request('/sync', post({ id: ID, n: 'Biboy', a: answers }))).status, 403)

  assert.deepEqual(await (await api.request('/confirm', post({ token, preview: true }))).json(), { nickname: 'Biboy' })
  assert.equal((await api.request('/confirm', post({ token }))).status, 400)
  assert.equal((await api.request('/sync', post({ id: ID, events: [] }))).status, 403)
  assert.deepEqual(await (await api.request('/sync',post({id:ID,events:[],checkConsent:true}))).json(), {pending:true})
  const confirmed = await (await api.request('/confirm', post({ token, consent: true }))).json()
  assert.equal(confirmed.nickname, 'Biboy')
  assert.equal((await (await api.request('/sync',post({id:ID,events:[],checkConsent:true}))).json()).code, confirmed.code)
  assert.match(confirmed.code, /^[A-Z2-9]{10}$/)
  assert.equal((await api.request('/learners/'+ID+'/email', post({email:'other@example.com', consent:true}))).status,409)
  const synced = await (await api.request('/sync', post({ id: ID, n: 'Biboy', a: answers }))).json()
  assert.equal(synced.ok, 2)

  // The email itself is never stored, only a hash.
  const row = db.prepare('SELECT * FROM learners WHERE id = ?').get(ID) as Record<string, unknown>
  assert.ok(!JSON.stringify(row).includes('example.com'))

  // Recovery: same reply for unknown emails, and a mail with the sign-in link for the right one.
  assert.deepEqual(await (await api.request('/recover', post({ email: 'nobody@example.com' }))).json(), { sent: true })
  assert.equal(mail.length, 1)
  await api.request('/recover', post({ email: 'mama@example.com' }))
  assert.equal(mail.length, 2)
  const code = /signin#([A-Z2-9]{10})/.exec(mail[1].text)![1]
  assert.equal(code, synced.code)
  assert.equal(code, confirmed.code)
  assert.equal((await (await api.request('/signin', post({ code }))).json()).nickname, 'Biboy')

  // Used links can't be reused.
  assert.equal((await api.request('/confirm', post({ token }))).status, 404)
})

test('sign-in guessing is limited', async () => {
  const { api } = setup()
  const tries = []
  for (let i = 0; i < 12; i++) tries.push((await api.request('/signin', { ...post({ code: 'AAAABBBBCC' }), headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.9' } })).status)
  assert.equal(tries.at(-1), 429)
})

test('without email set up, email features say so', async () => {
  const api = createApi(openDb(':memory:'))
  assert.deepEqual(await (await api.request('/email/status',post({}))).json(), {enabled:false})
  assert.equal((await api.request('/recover', post({ email: 'a@b.co' }))).status, 503)
  assert.equal((await api.request('/learners/'+ID+'/email',post({email:'a@b.co',consent:true}))).status,503)
  assert.equal(createMailer({NODE_ENV:'production', MAIL_DEV:'1'}),null)
  assert.equal(createMailer({SMTP_URL:'smtps://smtp.example.com'}),null)
})

test('resending replaces the old link and only the newest unexpired request can be confirmed', async () => {
  const {api,mail,db} = setup()
  const send = (email:string) => api.request('/learners/'+ID+'/email',post({email,consent:true,lang:'fil'}))
  for (const invalid of ['a@b.co,b@b.co','a@b.co\r\nBcc: x@b.co','Someone <a@b.co>']) {
    assert.equal((await send(invalid)).status,400)
  }
  assert.equal(mail.length,0)
  await send('a@b.co')
  await send('b@b.co')
  const [first,last] = mail.map(x => /confirm#(\S+)/.exec(x.text)![1])
  assert.match(mail[1].text,/7 araw/)
  assert.equal((await api.request('/confirm',post({token:first,consent:true}))).status,404)
  assert.equal((await api.request('/confirm',post({token:last,preview:true}))).status,200)
  db.prepare('UPDATE email_tokens SET created_at=0').run()
  assert.equal((await api.request('/confirm',post({token:last,consent:true}))).status,404)
  assert.equal((await api.request('/sync',post({id:ID,events:[]}))).status,403)
})

test('a private link uses the configured site, and delivery errors are safe to display',async () => {
  let text = ''
  const api = createApi(openDb(':memory:'),[],{send:async (_to,_subject,body) => {
    text = body
    throw Error('recipient@example.com')
  }})
  const req = post({email:'a@b.co',consent:true})
  const res = await api.request('/learners/'+ID+'/email',{...req,headers:{...req.headers,host:'bad.example'}})
  assert.match(text,/https:\/\/mangomeowph\.com\/confirm#/)
  assert.equal(res.status,503)
  assert.deepEqual(await res.json(),{error:'Email delivery failed. Try again later.'})
  const token = /confirm#(\S+)/.exec(text)![1]
  await api.request('/confirm',post({token,consent:true}))
  const recover = await api.request('/recover',post({email:'a@b.co'}))
  assert.deepEqual(await recover.json(),{sent:true})
})
