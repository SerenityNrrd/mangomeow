// The Android base contains Mango Links, shared fonts, controls and a local catalog.
import { readFileSync, writeFileSync, mkdirSync, unlinkSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { mascotArt } from '../src/lib/mascot'
import { words } from '../src/games/word-trails/words'
import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'

const generated = resolve('mobile/android/mango-links/build/generated')
const optional = { trails: 'WordTrails' }

function offlineMedia() {
  const data = (path: string, mime: string) =>
    'data:' + mime + ';base64,' + readFileSync('packs/media/' + path).toString('base64')
  const media: Record<string,string> = {}
  for (const [en, fil] of words) {
    media[en] = data('pics/read/' + en + '.svg', 'image/svg+xml')
    media['en/' + en] = data('en/' + en + '.mp3', 'audio/mpeg')
    media['fil/' + fil] = data('fil/' + fil + '.mp3', 'audio/mpeg')
  }
  return `const media = ${JSON.stringify(media)};
    export const picture = en => media[en];
    export const recording = (word,lang) => media[lang+'/'+word]`
}

export default defineConfig({
  plugins: [preact(), {
    name: 'mango-links-offline',
    load(id) {
      if (id.endsWith('/games/word-trails/media.ts')) return offlineMedia()
    },
    // Extract only after Rollup has finalized every import and content hash.
    // Each game is one lazy module with its own styles, pictures and recordings.
    writeBundle(options, bundle) {
      const output = options.dir!
      const downloads = resolve(generated, 'gameDownloads')
      rmSync(downloads, { recursive: true, force: true })
      mkdirSync(downloads, { recursive: true })
      const catalog: Record<string,unknown> = {}
      for (const [id, name] of Object.entries(optional)) {
        const chunk = Object.values(bundle).find(c => c.type === 'chunk' && c.name === name && c.isDynamicEntry)
        if (!chunk || chunk.type !== 'chunk') throw Error('Missing optional game ' + name)
        const path = resolve(output, chunk.fileName)
        const bytes = gzipSync(readFileSync(path), { level: 9 })
        const sha256 = createHash('sha256').update(bytes).digest('hex')
        const filename = id + '-' + sha256.slice(0, 20) + '.pack'
        writeFileSync(resolve(downloads, filename), bytes)
        unlinkSync(path)
        catalog[id] = { module: '/' + chunk.fileName, filename, sha256, bytes: bytes.length }
      }
      writeFileSync(resolve(output, 'games.json'), JSON.stringify(catalog))
    },
    transformIndexHtml: {
      order: 'pre',
      handler: html => html
        .replace('/src/main.tsx', '/src/games/mango-links/standalone.tsx')
        .replace(/<link rel="(icon|manifest)"[^>]+>|<meta name="description"[^>]+>/g, '')
        .replace('<title>MangoMeow</title>', '<title>Mango Links · MangoMeow</title>'),
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: mascotArt.slice(1), source: readFileSync('public/icon.svg') })
      for (const fileName of ['type/baloo-800.woff2', 'type/caveat-700.woff2', 'type/baloo-LICENSE.txt', 'type/caveat-LICENSE.txt']) {
        this.emitFile({ type: 'asset', fileName, source: readFileSync('public/' + fileName) })
      }
      this.emitFile({ type: 'asset', fileName: 'type/lexend-LICENSE.txt', source: readFileSync('node_modules/@fontsource-variable/lexend/LICENSE') })
      this.emitFile({ type: 'asset', fileName: 'preact-LICENSE.txt', source: readFileSync('node_modules/preact/LICENSE') })
    },
  }],
  build: {
    copyPublicDir: false,
    outDir: 'mobile/android/mango-links/build/generated/gameAssets/mango-links',
    target: 'es2019',
    emptyOutDir: true,
  },
})
