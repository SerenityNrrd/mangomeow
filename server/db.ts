import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { Pool, type PoolClient } from 'pg'
import { decodeAnswers } from '../src/lib/wire.js'

export type Database = DatabaseSync | Pool
type Value = string | number | null
// SQL in this module and the routes uses ? only for bind parameters.
export class DB {
  constructor(private conn: DatabaseSync | PoolClient) {}
  get lock() { return this.conn instanceof DatabaseSync ? '' : ' FOR UPDATE' }
  private async query(sql: string, args: Value[]) {
    if (this.conn instanceof DatabaseSync) return this.conn.prepare(sql).all(...args)
    let i = 0
    return (await this.conn.query(sql.replace(/\?/g, () => '$' + ++i), args)).rows
  }
  async all<T = Record<string, unknown>>(sql: string, ...args: Value[]): Promise<T[]> {
    return await this.query(sql, args) as T[]
  }
  async get<T = Record<string, unknown>>(sql: string, ...args: Value[]) {
    return (await this.all<T>(sql, ...args))[0] as T | undefined
  }
  async run(sql: string, ...args: Value[]) {
    if (this.conn instanceof DatabaseSync) return Number(this.conn.prepare(sql).run(...args).changes)
    let i = 0
    return (await this.conn.query(sql.replace(/\?/g, () => '$' + ++i), args)).rowCount ?? 0
  }
}

const tails = new WeakMap<DatabaseSync, Promise<void>>()
export async function transaction<T>(database: Database, fn: (db: DB) => Promise<T>): Promise<T> {
  // No other request may use this SQLite connection while a transaction is open.
  let release = () => {}
  let conn: DatabaseSync | PoolClient
  if (database instanceof DatabaseSync) {
    const previous = tails.get(database)
    tails.set(database, new Promise<void>(done => { release = done }))
    await previous
    conn = database
  } else {
    const client = await database.connect()
    conn = client
    release = () => client.release()
  }
  const db = new DB(conn)
  try {
    await db.run('BEGIN')
    const result = await fn(db)
    await db.run('COMMIT')
    return result
  } catch (error) {
    await db.run('ROLLBACK').catch(() => {})
    throw error
  } finally { release() }
}

const schema = `
  CREATE TABLE IF NOT EXISTS classes (
    code TEXT PRIMARY KEY, teacher_key TEXT NOT NULL, name TEXT NOT NULL, grade TEXT, created_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS seats (
    class_code TEXT NOT NULL, seat INTEGER NOT NULL, consent_at BIGINT, PRIMARY KEY (class_code, seat)
  );
  CREATE TABLE IF NOT EXISTS learners (
    id TEXT PRIMARY KEY, nickname TEXT NOT NULL, class_code TEXT, consent_at BIGINT, updated_at BIGINT NOT NULL,
    seat INTEGER, perfect_tests TEXT, sign_in_code TEXT, email_hash TEXT, email_confirmed_at BIGINT,
    revision INTEGER NOT NULL DEFAULT 0, study_state TEXT
  );
  CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS email_tokens (
    token TEXT PRIMARY KEY, learner_id TEXT NOT NULL, email_hash TEXT NOT NULL, created_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS attempts (
    learner_id TEXT NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
    event_id TEXT NOT NULL, skill TEXT NOT NULL, ok INTEGER NOT NULL, at BIGINT NOT NULL,
    PRIMARY KEY (learner_id, event_id)
  );
  CREATE INDEX IF NOT EXISTS attempts_recent ON attempts(learner_id,skill,at DESC,event_id DESC);
  CREATE INDEX IF NOT EXISTS learners_class ON learners(class_code);
`
const indexes = `
  CREATE UNIQUE INDEX IF NOT EXISTS learners_code ON learners(sign_in_code);
  CREATE INDEX IF NOT EXISTS learners_email ON learners(email_hash);
`

/** Development and local installations. Upgrade pre-sync SQLite files in place. */
export function openDb(file: string) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; BEGIN IMMEDIATE;')
  try {
    db.exec(schema)
    for (const [table, columns] of Object.entries({
      learners: ['consent_at BIGINT','seat INTEGER','perfect_tests TEXT','sign_in_code TEXT','email_hash TEXT','email_confirmed_at BIGINT','revision INTEGER NOT NULL DEFAULT 0','study_state TEXT'],
      classes: ['grade TEXT'],
    })) {
      const existing = new Set(db.prepare(`PRAGMA table_info(${table})`).all().map(r => r.name))
      for (const spec of columns) if (!existing.has(spec.split(' ')[0])) db.exec(`ALTER TABLE ${table} ADD COLUMN ${spec}`)
    }
    db.exec(indexes)
    if (db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='syncs'").get()) {
      const insert = db.prepare('INSERT INTO attempts VALUES (?,?,?,?,?)')
      for (const row of db.prepare('SELECT * FROM syncs ORDER BY id').iterate()) {
        const answers = decodeAnswers(String(row.answers))
        if (!answers) throw Error('Invalid saved answer batch')
        answers.forEach((a, i) => insert.run(row.learner_id, `legacy-${row.id}-${i}`, a.skill, +a.ok, a.at))
      }
      db.exec('DROP TABLE syncs')
    }
    db.exec('COMMIT')
    return db
  } catch (error) { db.exec('ROLLBACK'); db.close(); throw error }
}

export async function openPostgres(connectionString: string, initialize = true) {
  const pool = new Pool({ connectionString, max: 12, connectionTimeoutMillis: 5000, idleTimeoutMillis: 30000,
    statement_timeout: 15000, idle_in_transaction_session_timeout: 25000 })
  pool.on('error', () => console.error('PostgreSQL connection lost'))
  try {
    await transaction(pool, async db => {
      if (!initialize) {
        if (!await db.get("SELECT 1 FROM meta WHERE key='sqlite_import'")) throw Error('PostgreSQL import has not been verified')
        return
      }
      await db.run('SELECT pg_advisory_xact_lock(184530713)')
      for (const sql of (schema + indexes).split(';')) if (sql.trim()) await db.run(sql)
    })
    return pool
  } catch (error) { await pool.end(); throw error }
}
