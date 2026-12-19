import { createHash } from 'node:crypto'
import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'
import { catalog, sizes, signedCatalog } from './scripts/catalog'

export default defineConfig(({ mode }) => {
  const mobile = mode === 'classroom'
  const data = catalog()
  return {
    plugins: [preact(), {
      name: 'classroom',
      generateBundle() {
        if (mobile) this.emitFile({ type: 'asset', fileName: 'catalog.json', source: JSON.stringify(signedCatalog(data)) })
      },
      transformIndexHtml(html) {
        if (!mobile) return html
        const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1]
        if (!script) throw Error('Missing appearance settings script')
        const hash = createHash('sha256').update(script).digest('base64')
        return html.replace('<head>', `<head>
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-${hash}'; connect-src 'self'; img-src 'self' data: blob:; media-src 'self' data: blob:; object-src 'none'; frame-src 'none'; style-src 'self' 'unsafe-inline'; base-uri 'none'">`)
      },
    }],
    define: { __CLASSROOM_SIZES__: JSON.stringify(sizes(data)) },
    build: { outDir: mobile ? 'mobile/www' : 'dist', target: 'es2019', cssCodeSplit: false },
    server: { proxy: { '/api': 'http://localhost:3000', '/packs': 'http://localhost:3000' } },
  }
})
