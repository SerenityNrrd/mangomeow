// Line graphs (Grade 5): reading a value, finding the highest and lowest, the rise or fall between two points,
// the biggest change, and the range from highest to lowest. Data sets (temperature in Baguio, rainfall in typhoon season,
// rice sold at a store, a mongo plant growing) come from the pack; the numbers are new each time.
import { choices, engine46, fmt, near, pick, rand, range, shuffle, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'read' | 'max' | 'min' | 'change' | 'biggest' | 'range'
export interface GraphSet { title: string; xs: string[]; unit: string; /** What one value is: "the temperature", "the rainfall". */ what: string; /** "at" 8 AM, "on" Tuesday, "in" June. */ at: string; lo: number; hi: number; scales: number[]; /** Values that only grow (a plant's height). */ up?: boolean }
export interface LineGraphContent { kinds: Kind[]; cue: Record<string, string>; sets: GraphSet[] }

interface G { si: number; title: string; xs: string[]; ys: number[]; scale: number; unit: string; top: number }

function data(c: LineGraphContent, si: number): G {
  const s = c.sets[si]
  const stepOf = (sc: number) => (sc % 2 === 0 ? sc / 2 : sc)
  const levels = (st: number) => Math.floor(s.hi / st) - Math.ceil(s.lo / st) + 1
  // A scale needs enough values between lo and hi for one clear highest, lowest and biggest change.
  const need = s.up ? s.xs.length + 4 : 7
  const ok = (s.scales ?? []).filter(sc => sc > 0 && levels(stepOf(sc)) >= need)
  const scale = ok.length ? pick(ok) : Math.max(1, Math.min(...(s.scales ?? [1])))
  const step = ok.length ? stepOf(scale) : Math.max(1, Math.floor((s.hi - s.lo) / (need + 2)))
  let ys: number[] = []
  for (let tries = 0; tries < 2000; tries++) {
    ys = s.xs.map(() => step * rand(Math.ceil(s.lo / step), Math.floor(s.hi / step)))
    if (s.up) ys.sort((a, b) => a - b)
    const mx = Math.max(...ys), mn = Math.min(...ys)
    const diffs = ys.slice(1).map((y, i) => Math.abs(y - ys[i]))
    const big = Math.max(...diffs)
    if (ys.filter(y => y === mx).length === 1 && ys.filter(y => y === mn).length === 1 && diffs.filter(d => d === big).length === 1 && diffs.every(d => d > 0)) break
  }
  const mx = Math.max(...ys)
  return { si, title: s.title, xs: s.xs, ys, scale, unit: s.unit, top: Math.ceil((mx + step) / scale) * scale }
}

function make(skill: string, c: LineGraphContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  const si = rand(0, c.sets.length - 1)
  const s = c.sets[si]
  const g = data(c, si)
  const { xs, ys, scale } = g
  const u = s.unit
  const fil = c.cue[kind]
  const key = `${si}${kind}${ys.join()}`
  const base = { kind, fil, fig: g, figTest: true, unit: u }
  const say = (y: number) => `${fmt(y)}${u ? ' ' + u : ''}`
  if (kind === 'read') {
    const i = rand(0, xs.length - 1), y = ys[i]
    const half = scale % 2 === 0 ? scale / 2 : scale
    const wrong = [y + half, y - half, y + scale, y - scale, ...ys.filter((_, j) => j !== i), ...near(y)].filter(v => v >= 0 && v !== y)
    const d: D46 = { ...base, q: `What was ${s.what} ${s.at} ${xs[i]}?`, hint: `Find ${xs[i]} at the bottom, go up to the dot, then across to the numbers. Each line is ${fmt(scale)}.`, steps: [`Go up from ${xs[i]} to the dot.`, `Read across: ${say(y)}.`], v: { i } }
    return { skill, key: key + i, answer: y, options: choices(y, wrong), data: d }
  }
  if (kind === 'max' || kind === 'min') {
    const y = kind === 'max' ? Math.max(...ys) : Math.min(...ys)
    const i = ys.indexOf(y)
    const others = shuffle(xs.filter((_, j) => j !== i)).sort((a, b) => Math.abs(ys[xs.indexOf(a)] - y) - Math.abs(ys[xs.indexOf(b)] - y))
    const d: D46 = { ...base, q: kind === 'max' ? `When was ${s.what} highest?` : `When was ${s.what} lowest?`, unit: undefined, hint: kind === 'max' ? 'Find the highest dot on the line.' : 'Find the lowest dot on the line.', steps: [`The ${kind === 'max' ? 'highest' : 'lowest'} dot is at ${xs[i]}: ${say(y)}.`], v: {} }
    return { skill, key, answer: xs[i], options: choices(xs[i], others), data: d }
  }
  if (kind === 'change') {
    const i = rand(0, xs.length - 2), a = ys[i], b = ys[i + 1]
    const ans = Math.abs(b - a)
    const up = b > a
    const wrong = [a + b, a, b, ans + scale, Math.abs(ans - scale), ...near(ans, scale)].filter(v => v > 0 && v !== ans)
    const d: D46 = { ...base, q: `By how much did ${s.what} ${up ? 'go up' : 'go down'} from ${xs[i]} to ${xs[i + 1]}?`, hint: 'Read both values, then subtract the smaller from the bigger.', steps: [`${xs[i]}: ${say(a)}. ${xs[i + 1]}: ${say(b)}.`, `${fmt(Math.max(a, b))} − ${fmt(Math.min(a, b))} = ${say(ans)}.`], v: { i } }
    return { skill, key: key + i, answer: ans, options: choices(ans, wrong), data: d }
  }
  if (kind === 'biggest') {
    const diffs = ys.slice(1).map((y, i) => y - ys[i])
    const rise = Math.random() < 0.5 && diffs.some(d => d > 0) || !diffs.some(d => d < 0)
    const pool = diffs.map((d, i) => [d, i] as const).filter(([d]) => (rise ? d > 0 : d < 0))
    const top = pool.reduce((m, p) => (Math.abs(p[0]) > Math.abs(m[0]) ? p : m))
    // Ties among rises (or falls) make two right answers: ask about all changes instead.
    const ties = pool.filter(p => Math.abs(p[0]) === Math.abs(top[0])).length > 1
    const set = ties ? diffs.map((d, i) => [d, i] as const) : pool
    const best = set.reduce((m, p) => (Math.abs(p[0]) > Math.abs(m[0]) ? p : m))
    const lab = (i: number) => `${xs[i]} to ${xs[i + 1]}`
    const ans = lab(best[1])
    const wrong = shuffle(diffs.map((_, i) => i).filter(i => i !== best[1])).map(lab)
    const what = ties ? 'change the most' : rise ? 'go up the most' : 'go down the most'
    const d: D46 = { ...base, q: `Between which two points did ${s.what} ${what}?`, unit: undefined, hint: 'Look for the steepest part of the line.', steps: [...diffs.map((d, i) => `${lab(i)}: ${d > 0 ? 'up' : 'down'} ${fmt(Math.abs(d))}`), `The biggest ${ties ? 'change' : rise ? 'rise' : 'drop'} is ${ans}.`], v: {} }
    return { skill, key: key + what, answer: ans, options: choices(ans, wrong), data: d }
  }
  const mx = Math.max(...ys), mn = Math.min(...ys), ans = mx - mn
  const wrong = [mx + mn, mx, mn, ans + scale, ...near(ans, scale)].filter(v => v > 0 && v !== ans)
  const d: D46 = { ...base, q: `What is the difference between the highest and the lowest ${s.what.replace(/^the /, '')}?`, hint: 'Find the highest dot and the lowest dot. Subtract.', steps: [`Highest: ${say(mx)}. Lowest: ${say(mn)}.`, `${fmt(mx)} − ${fmt(mn)} = ${say(ans)}.`], v: {} }
  return { skill, key, answer: ans, options: choices(ans, wrong), data: d }
}

/** A line graph drawn from the numbers, grid lines every `scale`. */
function LineG({ g }: { g: G }) {
  const W = 340, H = 220, left = 44, bottom = 40, top = 26
  const pw = W - left - 14, ph = H - bottom - top
  const n = g.xs.length
  const x = (i: number) => left + (i + 0.5) * (pw / n)
  const y = (v: number) => top + ph - (v / g.top) * ph
  const lines = g.top / g.scale
  const pts = g.ys.map((v, i) => `${x(i)},${y(v)}`).join(' ')
  return (
    <svg class="m46-fig m46-graph" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Line graph: ${g.title}. Each line is ${g.scale}. ${g.xs.map((t, i) => `${t}: ${g.ys[i]}`).join(', ')}`}>
      <text x={W / 2} y={14} text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">{g.title}</text>
      {range(lines + 1).map(i => (
        <g key={i}>
          <path d={`M${left} ${y(i * g.scale)} H${W - 10}`} stroke={i ? '#d3c3a3' : '#6b3f12'} stroke-width={i ? 1 : 2} />
          {(lines <= 10 || i % 2 === 0) && <text x={left - 5} y={y(i * g.scale) + 4} text-anchor="end" font-size="11" fill="currentColor">{fmt(i * g.scale)}</text>}
        </g>
      ))}
      <path d={`M${left} ${top - 4} V${top + ph}`} stroke="#6b3f12" stroke-width="2" />
      {g.unit && <text x={6} y={top - 8} font-size="11" font-weight="600" fill="currentColor">{g.unit}</text>}
      <polyline points={pts} fill="none" stroke="#c06a2b" stroke-width="3" stroke-linejoin="round" />
      {g.ys.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="4.5" fill="#ffc233" stroke="#6b3f12" stroke-width="2" />)}
      {g.xs.map((t, i) => <text key={i} x={x(i)} y={H - bottom + 16 + (n > 6 && i % 2 ? 12 : 0)} text-anchor="middle" font-size={n > 6 ? 10 : 11} font-weight="600" fill="currentColor">{t}</text>)}
    </svg>
  )
}

const Draw: Draw = ({ fig }) => <LineG g={fig} />

export const lineGraphEngine = engine46({
  make,
  Draw,
  teach: () => ['read', pick(['max', 'min']), pick(['change', 'range'])],
  intro: c => {
    const g = data(c, 0)
    return {
      title: 'A line shows change',
      lines: [
        'Write the temperature outside your classroom every two hours, from morning to afternoon. A line graph turns that list into a picture.',
        'Each dot is one reading. Read a dot by going down to the time and across to the number. Check the scale first: here each line is ' + fmt(g.scale) + '.',
        'Where the line goes up, the value rose. Where it goes down, it fell. The steepest part is the biggest change.',
      ],
      fig: g,
    }
  },
  how: 'Use the line graph to answer. Gamitin ang line graph sa pagsagot.',
})
