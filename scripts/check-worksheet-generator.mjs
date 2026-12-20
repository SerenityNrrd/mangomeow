// Run after installing Chromium for playwright-core, or set CHROMIUM_PATH.
import { readFileSync, readdirSync } from 'node:fs'
import { build } from 'vite'
import { chromium } from 'playwright-core'

const lessons = Object.assign({}, ...readdirSync('packs').filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync('packs/' + f, 'utf8')).lessons))
const entry = `
import { engineFor } from '/src/lessons/engines'
import { SKILLS } from '/src/lib/skills'
import { paperChoices } from '/src/lib/sheet-format'
import { defaultLayout, readBatch } from '/src/lib/worksheet-id'
import { freshBatch, generateWorksheet, sizeOf } from '/src/lib/worksheet-generator'
window.verify = (packs) => {
  let count = 0
  const issues = []
  for (const skill of SKILLS) {
    const E = engineFor(skill), c = packs[skill.id]
    const test = (condition, text) => { if (!condition) throw Error(text) }
    try {
      test(E && c, 'missing content')
      for (const kind of ['practice','test']) for (const difficulty of ['easy','standard','challenge']) {
        const settings = {skill,kind,difficulty,lang:kind === 'practice'?'en':'fil',layout:defaultLayout(skill)}
        const batch = freshBatch(settings, 30, E, c)
        const restored = readBatch(batch.map(e => e.code).join(','))
        const seen = new Set()
        test(restored?.length === 30, 'batch IDs')
        for (const [i,e] of batch.entries()) {
          const data = generateWorksheet(e,E,c)
          test(JSON.stringify(data) === JSON.stringify(generateWorksheet(restored[i],E,c)), 'reprint '+e.code)
          test(data.items.length === sizeOf(skill,kind), 'count '+data.items.length+' '+kind)
          const fingerprint = JSON.stringify(data.forms || data.items.map(it => it.key))
          test(!seen.has(fingerprint), 'duplicate '+kind+' '+difficulty)
          seen.add(fingerprint)
          for (const it of data.items) {
            const {letters} = paperChoices(skill.lesson,it)
            if (letters) test(letters.length === it.options.length && it.options.filter(o => o === it.answer).length === 1, 'key '+e.code+' '+JSON.stringify([it.answer,it.options]))
            test(it.answer != null && (typeof it.answer !== 'number' || Number.isFinite(it.answer)), 'answer')
          }
          if (skill.subject === 'sci') test(data.items[0].data.study,'study')
          count++
        }
      }
    } catch(err) { issues.push(skill.id+' '+err.message) }
  }
  return {lessons: SKILLS.length, count, issues}
}`
const result = await build({
  configFile: false, logLevel: 'error', esbuild: { jsx: 'automatic', jsxImportSource: 'preact' },
  plugins: [{ name: 'check', resolveId(id) { if (id === 'check') return id }, load(id) { if (id === 'check') return entry } }],
  build: { write: false, minify: false, rollupOptions: { input: 'check', output: { format: 'iife', inlineDynamicImports: true } } },
})
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
try {
  const page = await browser.newPage()
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }))
  await page.goto('https://worksheets.invalid/')
  await page.addScriptTag({ content: result.output[0].code })
  const report = await page.evaluate(packs => window.verify(packs), lessons)
  console.log(report)
  if (report.issues.length) process.exitCode = 1
} finally { await browser.close() }
