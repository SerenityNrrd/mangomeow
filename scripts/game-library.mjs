// Run locally on the publishing machine. Never copy the private signing key
// into the website, Android build, container or repository.
import { createHash, createPublicKey, sign, verify } from 'node:crypto'
import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { build } from 'vite'
import preact from '@preact/preset-vite'

const directory = 'downloads/games/'
const file = directory + 'catalog.json'
const publicKey = createPublicKey({ key: readFileSync('mobile/games-public.der'), type: 'spki', format: 'der' })
const key = readFileSync(process.env.MANGO_GAMES_KEY || resolve(homedir(), '.config/mangomeow-games/catalog.pem'))
const signed = JSON.parse(readFileSync(file, 'utf8'))
const last = Buffer.from(signed.payload, 'base64')
if (!verify('sha256', last, publicKey, Buffer.from(signed.signature, 'base64'))) throw Error('Invalid previous catalog')
const catalog = JSON.parse(last)
const manifest = resolve(process.argv[2] || 'game.json')
const { id, title, en, fil, entry } = JSON.parse(readFileSync(manifest, 'utf8'))
if (!/^[a-z][a-z0-9-]{0,31}$/.test(id) || ['links', 'all', 'learn', 'grades', 'catalog', 'refresh'].includes(id)) throw Error('Invalid game id')
for (const [value, max] of [[title, 48], [en, 200], [fil, 200]]) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw Error('Check the game title and descriptions')
}
// A pack has exactly one JS module. Shared hooks and JSX must use the shell's
// stable runtime, not a second Preact instance or hashed app entry point.
const runtime = '/assets/games-v1.js'
const shared = new Set(['preact', 'preact/hooks', 'preact/jsx-runtime', '@mangomeow/game'])
const result = await build({
  configFile: false, publicDir: false, mode: 'game', plugins: [preact()],
  build: {
    write: false, target: 'es2019', minify: 'esbuild',
    lib: { entry: resolve(dirname(manifest), entry), formats: ['es'], fileName: () => 'game.js' },
    rollupOptions: {
      // Preserve root-relative runtime URLs for imports such as ../../Art.
      // Each downloaded module already runs under /assets/ on the device.
      makeAbsoluteExternalsRelative: false,
      external: name => shared.has(name) || /^(\.\.\/)+(Language|Sketch|Art)$/.test(name),
      output: { paths: () => runtime, inlineDynamicImports: true },
    },
  },
})
const output = (Array.isArray(result) ? result[0] : result).output
const module = output[0]
if (output.length !== 1 || module.type !== 'chunk' || !module.exports.includes('default') || module.dynamicImports.length)
  throw Error('Export a default component. Inline all assets and styles inside it.')
const bytes = gzipSync(module.code, { level: 9 })
if (bytes.length > 16 * 1024 * 1024) throw Error('Game exceeds 16 MiB')
const sha256 = createHash('sha256').update(bytes).digest('hex')
let game = catalog.games.find(g => g.id === id)
if (!game) {
  game = { id, added: catalog.revision + 1, versions: [] }
  catalog.games.push(game)
}
if (game.versions.at(-1)?.sha256 === sha256 && game.title === title && game.en === en && game.fil === fil)
  throw Error('Already published')
Object.assign(game, { title, en, fil })
game.versions = game.versions.filter(v => v.sha256 !== sha256)
game.versions.push({ sha256, bytes: bytes.length })
catalog.revision++
const payload = Buffer.from(JSON.stringify(catalog))
const signature = sign('sha256', payload, key)
if (!verify('sha256', payload, publicKey, signature)) throw Error('Wrong publishing key')
const data = JSON.stringify({ payload: payload.toString('base64'), signature: signature.toString('base64') }) + '\n'
if (Buffer.byteLength(data) > 256 * 1024) throw Error('Catalog exceeds 256 KiB')
const name = id + '-' + sha256.slice(0, 20) + '.pack'
writeFileSync(directory + name, bytes)
writeFileSync(file + '.next', data)
renameSync(file + '.next', file)
console.log('Prepared catalog revision', catalog.revision, 'and', name, 'for testing and a normal website push.')
