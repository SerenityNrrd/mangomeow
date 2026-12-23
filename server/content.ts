import { createHash, randomUUID } from 'node:crypto'
import { copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, symlinkSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

const sections = ['lessons', 'media', 'worksheets', 'downloads'] as const
type Section = typeof sections[number]

function section(path: string): Section | undefined {
  if (/^(packs\/media|audio|sketches|share|downloads\/characters)\//.test(path)) return 'media'
  if (/^(packs|downloads\/grades)\//.test(path)) return 'lessons'
  if (path.startsWith('downloads/MangoMeow-worksheets')) return 'worksheets'
  if (path.startsWith('downloads/')) return 'downloads'
}

function link(target: string, name: string) {
  const temp = name + '.' + randomUUID()
  symlinkSync(target, temp)
  renameSync(temp, name)
}

function directory(path: string) {
  mkdirSync(path, { recursive: true, mode: 0o750 })
  if (!lstatSync(path).isDirectory()) throw Error('Expected a content directory at ' + path)
}

// Keep rolling deployments independent. Only a changed section needs another
// copy. Publish it by atomic rename, never by updating an active tree in place.
function release(bundle: string, base: string, files: string[]) {
  const hash = createHash('sha256')
  for (const file of files) {
    hash.update(file).update('\0').update(createHash('sha256').update(readFileSync(join(bundle,file))).digest())
  }
  directory(base)
  const versions = join(base, 'releases')
  directory(versions)
  const version = hash.digest('hex')
  const dest = join(versions, version)
  if (!lstatSync(dest, {throwIfNoEntry:false})) {
    const stage = mkdtempSync(join(versions, '.publish-'))
    try {
      for (const file of files) {
        const output = join(stage,file)
        mkdirSync(dirname(output), {recursive:true, mode:0o750})
        copyFileSync(join(bundle,file), output)
      }
      try { renameSync(stage, dest) } catch (error) {
        // Another instance may have finished the same release first.
        if (!lstatSync(dest, {throwIfNoEntry:false})?.isDirectory()) throw error
      }
    } finally { rmSync(stage, {recursive:true, force:true}) }
  }
  if (!lstatSync(dest).isDirectory()) throw Error('Invalid content release')
  const root = realpathSync(dest)
  for (const file of files) {
    const path = join(root,file)
    if (realpathSync(path) !== path || !lstatSync(path).isFile()) throw Error('Invalid content file ' + file)
  }
  return version
}

// The image supplies the list of public files. Never serve a host directory
// wholesale. Private backups are outside all four mounts.
export function publishContent(bundle: string, dist: string, root: string) {
  const files = readdirSync(bundle, {recursive:true, withFileTypes:true})
    .filter(f => f.isFile()).map(f => relative(bundle, join(f.parentPath, f.name))).sort()
  const sources = new Map<string,string>()
  const published = new Map<string,string>()
  for (const group of sections) {
    const selected = files.filter(path => section(path) === group)
    if (!selected.length) throw Error('Missing content section ' + group)
    const base = resolve(root,group)
    const version = release(bundle,base,selected)
    published.set(base,version)
    for (const file of selected) sources.set(file,join(base,'releases',version,file))
  }
  for (const file of files) {
    const output = join(dist,file)
    mkdirSync(dirname(output), {recursive:true})
    link(sources.get(file) ?? resolve(bundle,file),output)
  }
  for (const [base,version] of published) link(join('releases',version),join(base,'current'))
}
