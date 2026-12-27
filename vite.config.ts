import { guideAudio } from './scripts/guide-audio'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'
import { gradeCatalog } from './scripts/grades'
import { mascotArt } from './src/lib/mascot'
import { catalog, sizes, signedCatalog } from './scripts/catalog'

// Keep the original filenames for downloads, but give changed files new cache keys.
function characterArtUrls() {
  const files = readdirSync('downloads/characters').filter(name => /\.(png|svg)$/.test(name))
  const paths = ['MangoMeow-cats.zip', ...files.map(name => 'characters/' + name)]
  return Object.fromEntries(paths.map(path => {
    const revision = createHash('sha256').update(readFileSync('downloads/' + path)).digest('hex').slice(0, 12)
    return [path, '/downloads/' + path + '?v=' + revision]
  }))
}

export default defineConfig(({ mode }) => {
  const mobile = mode === 'classroom'
  const data = catalog()
  return {
    plugins: [guideAudio(), preact(), {
      // The animation targets individual SVG fragments. Cache its revision in
      // the path so an old icon can't be served under a new query string.
      name: 'mango-art',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === mascotArt) req.url = '/icon.svg'
          next()
        })
      },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: mascotArt.slice(1), source: readFileSync('public/icon.svg') })
      },
    }, {
      name: 'classroom',
      generateBundle() {
        if (mobile) this.emitFile({ type: 'asset', fileName: 'catalog.json', source: JSON.stringify(signedCatalog(data)) })
        else {
          const source = gradeCatalog(data, (name, bytes) => {
            this.emitFile({ type: 'asset', fileName: 'downloads/grades/' + name, source: bytes })
          })
          this.emitFile({ type: 'asset', fileName: 'downloads/grades/catalog.json', source: source.legacy })
          this.emitFile({ type: 'asset', fileName: 'downloads/grades/lessons.json', source: source.lessons })
        }
      },
      transformIndexHtml(html, ctx) {
        if (!mobile) {
          if (!ctx.bundle) return html
          const recovery = readFileSync('src/boot-recovery.js', 'utf8')
          return html.replace('</title>', () => '</title>\n  <script>' + recovery + '</script>')
        }
        const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1]
        if (!script) throw Error('Missing appearance settings script')
        const hash = createHash('sha256').update(script).digest('base64')
        return html.replace('<head>', `<head>
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-${hash}'; connect-src 'self'; img-src 'self' data: blob:; media-src 'self' data: blob:; object-src 'none'; frame-src 'none'; style-src 'self' 'unsafe-inline'; base-uri 'none'">`)
      },
    }],
    define: {
      __CLASSROOM_SIZES__: JSON.stringify(sizes(data)),
      __CHARACTER_ART_URLS__: JSON.stringify(mobile ? {} : characterArtUrls()),
    },
    build: { outDir: mobile ? 'mobile/www' : 'dist', target: 'es2019', cssCodeSplit: false },
    server: { proxy: { '/api': 'http://localhost:3000', '/packs': 'http://localhost:3000' } },
  }
})
