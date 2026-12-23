// Run on a consistent backup. Never upgrade or modify the source file.
import { DatabaseSync, backup } from 'node:sqlite'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { openDb, openPostgres, transaction, type Database } from './db.js'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'

const tables = {
  classes: 'code,teacher_key,name,grade,created_at',
  seats: 'class_code,seat,consent_at',
  learners: 'id,nickname,class_code,consent_at,updated_at,seat,perfect_tests,sign_in_code,email_hash,email_confirmed_at,revision,study_state',
  attempts: 'learner_id,event_id,skill,ok,at',
  email_tokens: 'token,learner_id,email_hash,created_at',
  meta: 'key,value',
}

export async function migrate(source: string, target: Database) {
  const tmp = mkdtempSync(tmpdir() + '/mango-import-')
  const copy = tmp + '/source.db'
  try {
    const original = new DatabaseSync(source, { readOnly: true })
    try { await backup(original, copy) } finally { original.close() }
    const sqlite = openDb(copy)
    try {
      if (sqlite.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok' ||
          sqlite.prepare('PRAGMA foreign_key_check').get()) throw Error('Invalid source database')
      return await transaction(target, async db => {
        if (db.lock) await db.run('LOCK TABLE classes,seats,learners,attempts,email_tokens,meta IN ACCESS EXCLUSIVE MODE')
        // No automatic re-import on restart. A later re-import could restore deleted children.
        for (const table of Object.keys(tables)) {
          if (await db.get(`SELECT 1 FROM ${table} LIMIT 1`)) throw Error('Target is not empty. Import cancelled.')
        }
        const counts: Record<string, number> = {}
        for (const [table, columns] of Object.entries(tables)) {
          const keys = columns.split(',')
          const order = table === 'attempts' || table === 'seats' ? '1,2' : '1'
          const sql = `SELECT ${columns} FROM ${table} ORDER BY ${order}`
          const rows = sqlite.prepare(sql).all()
          for (const row of rows) await db.run(`INSERT INTO ${table} (${columns}) VALUES (${keys.map(() => '?')})`,
            ...keys.map(k => row[k] as string | number | null))
          // Compare values, including credentials and consent dates, without logging any of them.
          const fingerprint = (items: Record<string, unknown>[]) => items.map(r =>
            JSON.stringify(keys.map(k => r[k] === null ? null : String(r[k])))).sort()
          if (JSON.stringify(fingerprint(rows)) !== JSON.stringify(fingerprint(await db.all(sql)))) throw Error(`Verification failed for ${table}`)
          counts[table] = rows.length
        }
        await db.run("INSERT INTO meta (key,value) VALUES ('sqlite_import',?)", String(Date.now()))
        return counts
      })
    } finally { sqlite.close() }
  } finally { rmSync(tmp, { recursive: true, force: true }) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.env.DATABASE_URL || !process.argv[2]) throw Error('Set DATABASE_URL and supply a SQLite backup path.')
  const pool = await openPostgres(process.env.DATABASE_URL)
  try { console.log('Verified rows', await migrate(process.argv[2], pool)) }
  finally { await pool.end() }
}
