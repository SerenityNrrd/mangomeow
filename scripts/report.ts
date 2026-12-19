import { catalog, sizes, YEAR_LIMIT } from './catalog.js'
import { STAGES } from '../src/lib/skills.js'
const data = catalog()
const rows = sizes(data)
const blobs = new Map(Object.values(data.files).map(f => [f.hash, f.size]))
const unique = [...blobs.values()].reduce((sum, bytes) => sum + bytes, 0)
const separate = rows.filter(r => !r.quarter).reduce((sum, r) => sum + r.bytes + r.reused, 0)
const mb = (bytes: number) => (bytes / 1e6).toFixed(2)
const summary = `All ${data.packs.length} available packs together use ${mb(unique)} MB on one phone. Keeping a separate copy of each pack’s media would use ${mb(separate)} MB. Sharing identical files across packs and grades saves ${mb(separate - unique)} MB.`
if (process.argv.includes('--markdown')) {
  console.log('# Classroom content budget\n')
  console.log(summary + '\n')
  console.log('These are the lesson files available in this checkout. The 36-week estimate extends the current mix of lessons and recordings. Grades without recorded audio will grow if voices are added.\n')
  console.log('| Level | Weeks available | Packs | Current MB | Audio MB | MB saved by reuse | Estimated MB for 36 weeks |')
  console.log('|---|---|---:|---:|---:|---:|---:|')
  for (const stage of STAGES) {
    const r = rows.find(r => r.grade === stage.id.replace(/^g/, '') && !r.quarter)
    if (r) console.log('| ' + [stage.title, r.weeks.join(', '), r.count, mb(r.bytes), mb(r.voices), mb(r.reused), mb(r.bytes * 36 / r.weeks.length)].join(' | ') + ' |')
  }
  console.log('\nEach grade must stay below 1,000 MB. The build counts each unique file once across the whole grade. Reuse savings compare that total with adding every pack separately. Sizes exclude app installation, filesystem overhead, updates, network headers and retries.\n')
  console.log('Run `npm run packs:report` for current grade and quarter totals. Refresh this snapshot with `npm run packs:snapshot`.')
} else {
  console.log(summary)
  console.table(rows.map(r => ({
    level: r.grade, period: r.quarter || 'Year', weeks: r.weeks.length, packs: r.count,
    bytes: r.bytes, audio: r.voices, savedByReuse: r.reused,
    remaining: r.quarter ? '' : YEAR_LIMIT - r.bytes - 1,
    estimate36weeks: r.quarter ? '' : Math.ceil(r.bytes * 36 / r.weeks.length),
  })))
  console.log('Unique lesson and media bytes. Estimates assume the same mix for 36 weeks. No app or network overhead.')
}
