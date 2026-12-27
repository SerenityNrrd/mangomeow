import { guideAudio } from '../scripts/guide-audio'
// The learner and Mango Links run locally. Only grade and game listings,
// not their downloadable content, travel in the APK.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gradeCatalog } from '../scripts/grades'
import { catalog } from '../scripts/catalog'
import { mascotArt } from '../src/lib/mascot'
import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'

export default defineConfig({
  plugins: [guideAudio(true), preact(), {
    name: 'mango-links-offline',
    transformIndexHtml: {
      order: 'pre',
      handler: html => html
        .replace('/src/main.tsx', '/src/games/mango-links/standalone.tsx')
        .replace(/<link rel="(icon|manifest)"[^>]+>|<meta name="description"[^>]+>/g, ''),
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'grades.json', source: gradeCatalog(catalog()).lessons })
      this.emitFile({ type: 'asset', fileName: 'games.json', source: readFileSync('downloads/games/catalog.json') })
      this.emitFile({ type: 'asset', fileName: 'games-public.der', source: readFileSync('mobile/games-public.der') })
      // The two already-distributed Word Trails packs imported the old entry
      // chunk by its literal filename. Preserve them without a repeat download.
      for (const fileName of ['assets/index-D2AUE8cP.js', 'assets/index-Cb-PBNp9.js']) {
        this.emitFile({ type: 'asset', fileName, source:
          'export {useCopy as u,useState as d,useRef as A,jsx as a,Fragment as S,useMemo as T,useLayoutEffect as _,Cat as C,Mango as M,Icon as I} from "./games-v1.js"' })
      }
      this.emitFile({ type: 'asset', fileName: mascotArt.slice(1), source: readFileSync('public/icon.svg') })
      for (const fileName of ['type/baloo-800.woff2', 'type/caveat-700.woff2', 'type/baloo-LICENSE.txt', 'type/caveat-LICENSE.txt']) {
        this.emitFile({ type: 'asset', fileName, source: readFileSync('public/' + fileName) })
      }
      this.emitFile({ type: 'asset', fileName: 'type/lexend-LICENSE.txt', source: readFileSync('node_modules/@fontsource-variable/lexend/LICENSE') })
      this.emitFile({ type: 'asset', fileName: 'preact-LICENSE.txt', source: readFileSync('node_modules/preact/LICENSE') })
    },
  }],
  build: {
    rollupOptions: {
      input: { index: resolve('index.html'), runtime: resolve('mobile/game-runtime.ts') },
      preserveEntrySignatures: 'strict',
      output: { entryFileNames: c => c.name === 'runtime' ? 'assets/games-v1.js' : 'assets/[name]-[hash].js' },
    },
    copyPublicDir: false,
    outDir: 'mobile/android/mango-links/build/generated/gameAssets/mango-links',
    target: 'es2019',
    emptyOutDir: true,
  },
})
