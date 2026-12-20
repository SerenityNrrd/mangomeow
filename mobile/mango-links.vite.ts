// Android ships only the game, its offline fonts and the first-party accessibility controls.
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'

export default defineConfig({
  plugins: [preact(), {
    name: 'mango-links-offline',
    transformIndexHtml: {
      order: 'pre',
      handler: html => html
        .replace('/src/main.tsx', '/src/games/mango-links/standalone.tsx')
        .replace(/<link rel="(icon|manifest)"[^>]+>|<meta name="description"[^>]+>/g, '')
        .replace('<title>MangoMeow</title>', '<title>Mango Links · MangoMeow</title>'),
    },
    generateBundle() {
      for (const fileName of ['icon.svg', 'type/baloo-800.woff2', 'type/caveat-700.woff2', 'type/baloo-LICENSE.txt', 'type/caveat-LICENSE.txt']) {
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
