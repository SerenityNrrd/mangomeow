// Run after npm run build. Serve the built app and packs from a temporary local preview.
// For release tooling only, install Playwright + Chromium and PyMuPDF separately.
// node scripts/render-worksheets.cjs /tmp/papers && python3 scripts/worksheet-guide.py /tmp/papers
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const { SKILLS, STAGES } = require('../dist-server/src/lib/skills.js')
const dir = process.argv[2]
const set = '5461'
const json = (name, value) => fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify(value))

async function run() {
  fs.mkdirSync(dir, { recursive: true })
  json('skills', SKILLS)
  json('stages', STAGES)
  const { preview } = await import('vite')
  const server = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 0 } })
  const base = 'http://127.0.0.1:' + server.httpServer.address().port
  const packs = Object.fromEntries([...new Set(SKILLS.map(s => s.pack))].map(id => {
    const pack = JSON.parse(fs.readFileSync('dist/packs/' + id + '.json', 'utf8'))
    return [id, { pack: { ...pack, assets: [] } }]
  }))
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ serviceWorkers: 'block', viewport: { width: 703, height: 960 } })
    await page.addInitScript(saved => {
      localStorage.setItem('mm.language', 'en')
      localStorage.setItem('mm.packs', JSON.stringify(saved))
    }, packs)
    await page.emulateMedia({ media: 'print' })
    for (const [i, skill] of SKILLS.entries()) {
      for (const kind of ['practice', 'test']) {
        const name = String(i).padStart(3, '0') + kind[0]
        await page.goto(base + '/worksheet?' + new URLSearchParams({ unit: skill.id, kind, set }))
        await page.waitForSelector('.ws')
        const result = await page.evaluate(async () => {
          const imgs = [...document.querySelectorAll('.ws img')]
          await Promise.all(imgs.map(img => img.decode()))
          await document.fonts.ready
          return {
            title: document.querySelector('.ws .sheet-head').innerText,
            imgs: imgs.filter(img => !img.naturalWidth).map(img => img.src),
            bad: [...document.querySelectorAll('.ws *')]
              .filter(x => x.clientWidth && x.scrollWidth > x.clientWidth + 2 && !x.closest('svg'))
              .map(x => x.textContent.slice(0, 80)),
          }
        })
        if (result.imgs.length || result.bad.length) throw Error(name + ' ' + JSON.stringify(result))
        json(name, { ...result, id: skill.id })
        await page.pdf({ path: path.join(dir, name + '.pdf'), format: 'A4', tagged: false })
      }
    }
  } finally {
    await browser.close()
    await server.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
