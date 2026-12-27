import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { Pool } from 'pg'
import { createApi } from './app.js'
import { openDb, openPostgres, transaction, type Database } from './db.js'
import { migrate } from './migrate.js'
import { clockAt, restGap, studyMinutes } from '../src/lib/study-time.js'
import { STAGES } from '../src/lib/skills.js'
import { recentAnswers } from '../src/lib/study.js'

const id = '0'.repeat(24)
const at = 1798050054321
const attempt = (n: number) => ({skill: 'add10', ok: !!(n % 2), at, event: n.toString(16).padStart(24,'0')})
const body = (data: unknown, key = '',method = 'POST') => ({method, headers:{'content-type':'application/json','x-teacher-key':key},body:JSON.stringify(data)})

async function exercise(database: Database) {
  const dir = mkdtempSync(tmpdir()+'/mm-test-')
  try {
    const file = dir+'/test.db'
    const source = openDb(file)
    source.exec(`
      INSERT INTO meta VALUES ('email_pepper','test-pepper');
      INSERT INTO classes VALUES ('ABC234','teacher','Test','Grade 1',${at});
      INSERT INTO seats VALUES ('ABC234',1,${at});
      INSERT INTO learners (id, nickname, class_code, seat, sign_in_code, updated_at)
        VALUES ('${id}','Test','ABC234',1,'ABCDEFGHJK',${at});
      CREATE TABLE syncs(id INTEGER PRIMARY KEY,learner_id TEXT,answers TEXT,received_at INTEGER);
      INSERT INTO syncs VALUES (1,'${id}','add10@1765400000:y0n1',${at});
    `)
    source.close()
    assert.equal((await migrate(file,database)).attempts,2)
    await assert.rejects(migrate(file,database),/not empty/)
  } finally { rmSync(dir,{recursive:true,force:true}) }
  const api = createApi(database)
  const login = async () => (await api.request('/signin',body({code:'ABCDEFGHJK'}))).json()
  const sync = (data: object) => api.request('/sync',body({id,c:'ABC234',s:1,card:'ABCDEFGHJK',events:[],...data}))
  const initial = await login()
  assert.equal(initial.answers.length,2)
  assert.equal(initial.classStage,'g1')
  const first = {events:[attempt(1)], revision:initial.revision, tests:{add10:['12345678']},
    study:{lessons:{sub10:'learn',add20:'ready'},review:{add10:{at,step:1}},weekly:{'grade1-week1':{at,right:7,of:10}}, grade:{stage:'g1',at}}}
  const next = {events:[attempt(2)], revision:initial.revision, tests:{add10:['87654321']},
    study:{lessons:{sub10:'passed',add20:'learn'},review:{add10:{at:at+3,step:2}}, grade:{stage:'g2',at:at+3}}}
  const responses = await Promise.all([sync(first),sync(next),sync(first)])
  assert.ok(responses.every(r=>r.ok))
  const pulled = await (await sync({revision:initial.revision})).json()
  assert.equal(pulled.answers.length,4)
  assert.equal(pulled.revision,2)
  assert.equal(pulled.study.grade.stage,'g2')
  assert.equal(pulled.study.review.add10.step,2)
  assert.equal(pulled.study.weekly['grade1-week1'].right,7)
  assert.equal(pulled.tests.add10.length,2)
  assert.deepEqual(pulled.study.lessons,{sub10:'passed',add20:'ready'})
  assert.deepEqual((await login()).study.lessons,pulled.study.lessons)
  assert.equal((await (await sync({revision:2})).json()).answers,undefined)
  assert.equal((await sync({card:'OTHER'})).status,409)
  assert.equal((await sync({id:'1'.repeat(24),card:undefined})).status,409)
  assert.equal((await sync({events:[attempt(3),{...attempt(4),skill:'nonsense'}]})).status,400)
  assert.equal((await login()).answers.length,4)
  const more = Array.from({length:80},(_,i)=>attempt(i+3))
  assert.equal((await sync({events:more})).status,200)
  assert.deepEqual((await login()).answers,recentAnswers(more))
  const grid = await (await api.request('/classes/ABC234',{headers:{'x-teacher-key':'teacher'}})).json()
  assert.equal(grid.seats[0].mastery.add10,50)
  assert.equal(grid.seats[0].perfect.add10,2)
  assert.deepEqual(grid.seats[0].completed.sort(),['add10','sub10'])
  assert.equal((await (await api.request('/learners/'+id)).json()).answers.length,84)
  const consent = (consent:boolean) => api.request('/classes/ABC234/seats/1',body({consent},'teacher','PATCH'))
  await consent(false)
  assert.equal((await sync(first)).status,403)
  assert.equal((await api.request('/learners/'+id)).status,404)
  await consent(true)
  assert.equal((await sync(first)).status,409)
  assert.equal(await transaction(database,db=>db.get('SELECT 1 FROM attempts')),undefined)
  assert.equal((await transaction(database,db=>db.get("SELECT value FROM meta WHERE key='email_pepper'")))?.value,'test-pepper')
}

test('migration, two devices, replay, review, grade, test credits, consent withdrawal', async () => {
  const db = openDb(':memory:')
  try { await exercise(db) } finally { db.close() }
})

if (process.env.TEST_DATABASE_URL) test('PostgreSQL migration and concurrent devices in an isolated schema',async()=>{
  const connectionString = process.env.TEST_DATABASE_URL!
  const schema = 'test_' + randomBytes(10).toString('hex')
  const admin = new Pool({connectionString})
  await admin.query('CREATE SCHEMA '+schema)
  try {
    const url = new URL(connectionString)
    url.searchParams.set('options','-c search_path='+schema)
    const pool = await openPostgres(url.toString())
    try { await exercise(pool) } finally { await pool.end() }
  } finally {
    await admin.query('DROP SCHEMA '+schema+' CASCADE')
    await admin.end()
  }
})

test('study reminders lengthen by grade, pause across short gaps and reset after a break or a learner change',() => {
  assert.deepEqual(STAGES.map(s=>studyMinutes(s.id)),[30,30,30,30,30,60,60,60,90,90,90,120,120,240,240])
  const active = {id,at,elapsed:12345,eyes:12345}
  assert.equal(clockAt(active,id,at+100).elapsed,12345)
  assert.equal(clockAt(active,id,at+restGap).elapsed,0)
  assert.equal(clockAt(active,'other',at+100).elapsed,0)
})
