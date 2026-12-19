import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, sign } from 'node:crypto'
import { readFileSync, readdirSync, realpathSync } from 'node:fs'
import { resolve } from 'node:path'

export const YEAR_LIMIT = 1_000_000_000
type FileInfo = { hash: string; size: number }
type Row = { grade: string; week: number; quarter: number; paths: string[] }
type Catalog = { files: Record<string, FileInfo>; packs: Row[] }

export function catalog(root = 'packs'): Catalog {
  const files: Catalog['files'] = {}
  const packs: Row[] = []
  const base = realpathSync(root)
  for (const name of readdirSync(root).filter(n => n.endsWith('.json')).sort()) {
    const p = JSON.parse(readFileSync(resolve(root, name), 'utf8'))
    const grade = String(p.grade)
    const quarter = p.quarter ?? Math.ceil(p.week / 9)
    if (!/^(prek[12]|k|[1-9]|1[0-2])$/.test(grade) || !Number.isInteger(p.week) || p.week < 1 ||
      !Number.isInteger(quarter) || quarter < 1 || quarter > 4 ||
      !/^[a-z0-9-]+\.json$/.test(name) || name !== p.id + '.json' || !Array.isArray(p.assets)) throw Error('Check pack ' + name)
    const paths: string[] = ['/packs/' + name, ...new Set<string>(p.assets)]
    for (const [i, path] of paths.entries()) {
      if (i && !/^\/packs\/media\/(?:[a-z0-9-]+\/)+[a-z0-9-]+\.(?:mp3|svg)$/.test(path)) throw Error('Invalid media in ' + name)
      if (files[path]) continue
      const file = resolve(base, path.slice(7))
      if (realpathSync(file) !== file) throw Error('No links in classroom packs')
      const bytes = readFileSync(file)
      if (!bytes.length || bytes.length > 8_388_608) throw Error('Split or replace ' + path)
      files[path] = { hash: createHash('sha256').update(bytes).digest('hex'), size: bytes.length }
    }
    packs.push({ grade, week: p.week, quarter, paths })
  }
  return { files, packs }
}

export function sizes({ files, packs }: Catalog) {
  return [...new Set(packs.map(p => p.grade))].flatMap(grade => [0, 1, 2, 3, 4].flatMap(quarter => {
    const selected = packs.filter(p => p.grade === grade && (!quarter || p.quarter === quarter))
    if (!selected.length) return []
    const weeks = [...new Set(selected.map(p => p.week))].sort((a, b) => a - b)
    const seen = new Set<string>()
    let bytes = 0, reused = 0, voices = 0
    for (const path of selected.flatMap(p => p.paths)) {
      const { hash, size } = files[path]
      if (seen.has(hash)) { reused += size; continue }
      seen.add(hash)
      bytes += size
      if (path.endsWith('.mp3')) voices += size
    }
    if (bytes >= YEAR_LIMIT) throw Error('Grade ' + grade + ' reaches the 1 GB annual limit')
    return [{ grade, quarter, weeks, bytes, voices, reused, count: selected.length }]
  }))
}

// The verification key is in the platform-signed app. No key material comes from a QR or peer.
// Local builds use a one-use signing key. For a release supply an offline Ed25519 PEM path.
export function signedCatalog(data: Catalog) {
  const key = process.env.MANGO_PACK_KEY
    ? createPrivateKey(readFileSync(process.env.MANGO_PACK_KEY)) : generateKeyPairSync('ed25519').privateKey
  if (key.asymmetricKeyType !== 'ed25519') throw Error('Use an Ed25519 pack key')
  const payload = Buffer.from(JSON.stringify(data))
  return {
    publicKey: createPublicKey(key).export({ format: 'jwk' }).x!,
    payload: payload.toString('base64'), signature: sign(null, payload, key).toString('base64'),
  }
}
