// Rebuild the local, single-file edition with the same player and art as the website.
import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const folder = join(root, 'data/science-read-along')
const destination = join(folder, 'Who-ate-my-umbrella.html')
const { outputFiles } = await build({
  stdin: {
    resolveDir: join(root, 'src'), loader: 'tsx',
    contents: `
      import { render } from 'preact'
      import './styles.css'
      import './sketchbook.css'
      import { A11y } from './A11y'
      import Garden from './views/Garden'

      render(<>
        <a class="skip" href="#main">Skip to content</a>
        <main tabIndex={-1} id="main"><Garden/></main>
        <div class="noprint"><A11y/></div>
      </>, document.getElementById('app'))
    `,
  },
  write: false, bundle: true, minify: true, outdir: folder,
  jsx: 'automatic', jsxImportSource: 'preact',
  loader: { '.svg': 'text', '.woff2': 'dataurl' },
  plugins: [{
    name: 'offline-story',
    setup(builder) {
      builder.onResolve({ filter: /^\/type\// }, args => ({ path: join(root, 'public', args.path) }))
      // Omit internal route links when the rest of the site isn't available.
      builder.onResolve({ filter: /^\.\.\/Link$/ }, () => ({ path: 'link', namespace: 'offline' }))
      builder.onLoad({ filter: /.*/, namespace: 'offline' }, () => ({ contents: 'export const Link = () => null' }))
    },
  }],
})
const asset = extension => outputFiles.find(file => file.path.endsWith(extension)).text
const audio = readFileSync(join(root, 'downloads/who-ate-my-umbrella.mp3'), 'base64')
const js = asset('.js').replace(/\/downloads\/who-ate-my-umbrella\.mp3\?v=[a-f0-9]+/, 'data:audio/mpeg;base64,' + audio)
const theme = readFileSync(join(root, 'index.html'), 'utf8').match(/<script>.*?<\/script>/s)?.[0]
if (!theme || !js.includes('data:audio/mpeg;base64,')) throw new Error('Missing theme or audio in the offline story')
mkdirSync(folder, { recursive: true })
writeFileSync(destination, `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>Who ate my umbrella? · MangoMeow PH</title>
${theme}
<style>${asset('.css')}</style>
</head><body><div id="app"></div>
<script>${js.replace(/<\/script>/ig, '<\\/script>')}</script></body></html>`)
console.log(destination)
