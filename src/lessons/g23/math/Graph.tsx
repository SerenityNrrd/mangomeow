// Reading bar graphs (Grade 3): how many, which is most or fewest, how many more, how many in all.
// Scales of 1, 2, 5 and 10, with bars that may stop halfway between two lines.
// Concrete: a class survey kept as tally marks, turned into bars. Pictorial: the graph. Abstract: the numbers.
import { useState } from 'preact/hooks'
import { fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { choices, near, pick, Q, range, say } from './kit'
import { join, line, nums, sayChoice, type Line, type Say } from './talk'

type Kind = 'read' | 'most' | 'least' | 'diff' | 'total'
export interface GraphSet { title: Say; cats: { en: string }[]; ask: Record<Kind, string>; /** Scales that fit this data (days in a month stay small). */ scales?: number[] }
export interface GraphContent {
  kinds: Kind[]
  scales: number[]
  sets: GraphSet[]
  /** A short question in Filipino for each kind. */
  cue: Record<Kind, string>
  learn: { tally: Say; built: Say; scale: Say; go: string }
}
interface D { kind: Kind; si: number; cats: string[]; vals: number[]; scale: number; q: Line; a?: number; b?: number }

const COLORS = ['#ffc233', '#6dc08b', '#f08a6c', '#e8a64a', '#d98bb0']

/** Different values on the scale's lines, or halfway between two lines when that is still a whole number. */
function values(n: number, scale: number): number[] {
  const step = scale % 2 === 0 ? scale / 2 : scale
  const pool = shuffle(range(Math.floor((10 * scale) / step)).map(i => (i + 1) * step))
  return pool.slice(0, n)
}

function make(skill: string, c: GraphContent): Item {
  const kind = pick(c.kinds)
  const si = rand(0, c.sets.length - 1)
  const set = c.sets[si]
  const n = rand(Math.min(4, set.cats.length), set.cats.length)
  const cats = shuffle(set.cats.map(x => x.en)).slice(0, n)
  const scale = pick(set.scales ?? c.scales)
  const vals = values(n, scale)
  const title = line(set.title)
  const cue = c.cue[kind]
  const ask = (tpl: string, v: Record<string, string>) => { const l = line({ en: tpl }, v); return join(title, { ...l, fil: cue, hearFil: [[cue, 'fil']] }) }
  const key = `${si}${kind}${cats.join()}${vals.join()}`
  const base = { si, cats, vals, scale }
  if (kind === 'most' || kind === 'least') {
    const i = vals.indexOf(kind === 'most' ? Math.max(...vals) : Math.min(...vals))
    const answer = cats[i]
    return { skill, key, answer, options: choices(answer, shuffle(cats.filter(x => x !== answer))), data: { kind, ...base, q: ask(set.ask[kind], {}) } satisfies D }
  }
  const [a, b] = shuffle(range(n)).slice(0, 2).sort((x, y) => vals[y] - vals[x])
  const ok = (v: number) => v > 0 && v <= 20 * scale
  if (kind === 'read') {
    const v = vals[a]
    return { skill, key: key + a, answer: v, options: choices(v, [v + scale, v - scale, ...(scale > 1 ? [v + scale / 2, v - scale / 2] : []), vals[b], ...near(v)], v2 => ok(v2) && Number.isInteger(v2)), data: { kind, ...base, a, q: ask(set.ask.read, { cat: cats[a] }) } satisfies D }
  }
  const [x, y] = [vals[a], vals[b]]
  const answer = kind === 'diff' ? x - y : x + y
  const wrong = kind === 'diff' ? [x + y, answer + scale, answer - scale, y, x] : [x - y, answer + scale, answer - scale, ...near(answer)]
  return { skill, key: key + a + b, answer, options: choices(answer, wrong, ok), data: { kind, ...base, a, b, q: ask(set.ask[kind], { cat: cats[a], cat2: cats[b] }) } satisfies D }
}

/** A bar graph with grid lines every `scale`. `mark` outlines the bars a question is about. */
export function BarGraph({ cats, vals, scale, mark = [], onBar }: { cats: string[]; vals: number[]; scale: number; mark?: number[]; onBar?: (i: number) => void }) {
  const W = 320, H = 196, left = 34, bottom = 42, top = 8
  const max = 10 * scale, ph = H - bottom - top, bw = (W - left - 10) / cats.length
  const y = (v: number) => top + ph - (v / max) * ph
  return (
    <svg class="m23-graph" viewBox={`0 0 ${W} ${H}`} role={onBar ? 'group' : 'img'} aria-label={`Bar graph. Each line is ${scale}. ${cats.map((c, i) => `${c}: ${vals[i]}`).join(', ')}`}>
      {range(11).map(i => (
        <g key={i}>
          <path d={`M${left} ${y(i * scale)} H${W - 6}`} stroke={i ? '#d3c3a3' : '#6b3f12'} stroke-width={i ? 1 : 2} />
          {(scale > 1 || i % 2 === 0 || i === 10) && <text x={left - 5} y={y(i * scale) + 4} text-anchor="end" font-size="11" fill="currentColor" font-family="system-ui, sans-serif">{i * scale}</text>}
        </g>
      ))}
      {cats.map((c, i) => {
        const x = left + i * bw + bw * 0.18, w = bw * 0.64
        const bar = <rect x={x} y={y(vals[i])} width={w} height={(vals[i] / max) * ph} fill={COLORS[i % COLORS.length]} stroke="#6b3f12" stroke-width={mark.includes(i) ? 3.5 : 1.5} />
        return (
          <g key={i}>
            {onBar ? <g role="button" tabIndex={0} aria-label={c} style={{ cursor: 'pointer' }} onClick={() => onBar(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onBar(i) } }}>{bar}</g> : bar}
            <text x={x + w / 2} y={H - bottom + 15} text-anchor="middle" font-size={cats.length > 4 ? 10 : 12} font-weight="600" fill="currentColor" font-family="system-ui, sans-serif">
              {c.split(' ').map((word, j) => <tspan key={j} x={x + w / 2} dy={j ? 12 : 0}>{word}</tspan>)}
            </text>
          </g>
        )
      })}
      <path d={`M${left} ${top} V${top + ph}`} stroke="#6b3f12" stroke-width="2" />
    </svg>
  )
}

export const graphEngine: Engine = {
  items: (skill, c: GraphContent, n) => fresh(n, () => make(skill.id, c)),
  Ask({ item, mode }) {
    const x = item.data as D
    const mark = mode === 'practice' ? [x.a, x.b].filter((v): v is number => v !== undefined) : []
    return <Q line={x.q}><BarGraph cats={x.cats} vals={x.vals} scale={x.scale} mark={mark} /><p class="note">Each line is {x.scale}.</p></Q>
  },
  hint(item) {
    const x = item.data as D
    const half = x.scale > 1 ? ` A bar between two lines is halfway: ${x.scale / 2} more than the line below.` : ''
    if (x.kind === 'most' || x.kind === 'least') return `Look for the ${x.kind === 'most' ? 'tallest' : 'shortest'} bar.`
    if (x.kind === 'diff') return `Read both bars, then take the smaller from the bigger.${half}`
    if (x.kind === 'total') return `Read both bars, then add them.${half}`
    return `Go across from the top of the bar to the numbers. Each line is ${x.scale}.${half}`
  },
  text(item) {
    const x = item.data as D
    const table = x.cats.map((c, i) => `${c} ${x.vals[i]}`).join(', ')
    return `(${table}) ${x.q.en.split('. ').slice(-1)[0]}`
  },
  sheet: { how: 'Use the numbers from the graph. Gamitin ang mga bilang sa graph.', blank: true },
  input: it => (typeof it.answer === 'number' ? { say: true, type: 'number' } : {}),
  speakOption: v => (typeof v === 'string' ? [v, 'en'] : sayChoice(v)),
  print(item) {
    const x = item.data as D
    return <span class="m23-print">{x.q.en.split('. ').slice(-1)[0]} <BarGraph cats={x.cats} vals={x.vals} scale={x.scale} /></span>
  },
  Learn: GraphLearn,
}

/** Turn tally marks into bars (each line is 1); then read a graph whose lines go up by 2, 5 or 10. */
function GraphLearn({ content: c, focus, onDone }: { content: GraphContent; focus?: Item; onDone: () => void }) {
  const [ex] = useState(() => {
    const f = focus?.data as D | undefined
    const si = f?.si ?? rand(0, c.sets.length - 1)
    const cats = shuffle(c.sets[si].cats.map(x => x.en)).slice(0, 3)
    const scale = f && f.scale > 1 ? f.scale : pick((c.sets[si].scales ?? c.scales).filter(s => s > 1))
    const read = f ? f.cats : shuffle(c.sets[si].cats.map(x => x.en)).slice(0, 4)
    return { si, cats, tally: values(3, 1).map(v => Math.max(2, Math.min(v, 8))), scale, read, vals: f ? f.vals : values(read.length, scale) }
  })
  const [bars, setBars] = useState([0, 0, 0])
  const [heard, setHeard] = useState<number[]>([])
  const [page, setPage] = useState(0)
  const done = bars.every((b, i) => b === ex.tally[i])
  if (page === 0) {
    return (
      <div class="stage">
        <Q line={join(line(c.sets[ex.si].title), line(c.learn.tally))} />
        <table class="m23-tally">
          <tbody>{ex.cats.map((cat, i) => (
            <tr key={cat}>
              <th>{cat}</th>
              <td aria-label={`${ex.tally[i]} tally marks`}>{range(Math.floor(ex.tally[i] / 5)).map(g => <s key={g}>||||</s>)} {'|'.repeat(ex.tally[i] % 5)}</td>
              <td><button type="button" class="pill" aria-label={`Add 1 to ${cat}`} disabled={bars[i] >= ex.tally[i]} onClick={() => { const b = bars.map((x, j) => (j === i ? x + 1 : x)); setBars(b); say(nums(b[i])) }}>+1</button></td>
            </tr>
          ))}</tbody>
        </table>
        <BarGraph cats={ex.cats} vals={bars} scale={1} />
        {done && <Q line={line(c.learn.built)} />}
        <NextBtn ok={done} onClick={() => setPage(1)} />
      </div>
    )
  }
  const { read: cats, vals } = ex
  return (
    <div class="stage">
      <Q line={line(c.learn.scale, { s: ex.scale })} />
      <BarGraph cats={cats} vals={vals} scale={ex.scale} mark={heard} onBar={i => { say(nums(vals[i])); if (!heard.includes(i)) setHeard([...heard, i]) }} />
      <ul class="m23-heard" aria-live="polite">{heard.length ? heard.map(i => <li key={i}>{cats[i]}: <b>{vals[i]}</b></li>) : <li>…</li>}</ul>
      <NextBtn ok={heard.length === cats.length} last onClick={onDone} />
    </div>
  )
}
