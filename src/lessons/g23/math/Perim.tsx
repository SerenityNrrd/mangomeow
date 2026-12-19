// Perimeter (Grade 3): the distance all the way around a shape.
// Concrete: walk around the edge, adding each side. Pictorial: shapes with their sides marked, and squares
// on a grid. Abstract: 6 + 4 + 6 + 4 = 20, or 2 × (6 + 4) for a rectangle and 4 × 5 for a square.
import { useState } from 'preact/hooks'
import { fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { ActionLabel, choices, near, pick, Q, range } from './kit'
import { line, sayChoice, type Line, type Say } from './talk'

type Kind = 'rect' | 'square' | 'tri' | 'lshape' | 'grid' | 'missing' | 'story'
type Form = 'rect' | 'square' | 'tri'
export interface PerimContent {
  kinds: Kind[]
  units: string[]
  /** "cm" → "centimeters", said aloud. */
  unitWords: Record<string, string>
  names: string[]
  /** Word problems with their shape and unit: {name}, sides {a}, {b}, {c}. */
  stories: { en: string; shape: Form; unit: string }[]
  ask: Record<Exclude<Kind, 'story'>, Say>
  learn: { walk: Say; total: Say; rule: Say; go: string }
}
interface D { kind: Kind; sides: number[]; unit: string; q: Line; p: number; hide?: number }

const BROWN = '#6b3f12'
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0)

/** Three sides that make a real triangle, not a flat one. */
function triangle(lo: number, hi: number): number[] {
  for (;;) { const s = [rand(lo, hi), rand(lo, hi), rand(lo, hi)].sort((a, b) => a - b); if (s[0] + s[1] > s[2] + 1) return shuffle(s) }
}

/** Corner points of a shape, scaled to fit the drawing, and where each side's label goes. */
function points(kind: Kind, sides: number[], W = 200, H = 120): number[][] {
  if (kind === 'tri') {
    const [a, b, c] = sides
    const x = (b * b - a * a + c * c) / (2 * c), y = Math.sqrt(Math.max(1, b * b - x * x))
    const minX = Math.min(0, x), maxX = Math.max(c, x), s = Math.min(W / (maxX - minX), H / y)
    return [[0, y], [c, y], [x, 0]].map(([px, py]) => [(px - minX) * s, py * s])
  }
  if (kind === 'lshape') {
    const [w, h, w2, h2] = sides
    const s = Math.min(W / w, H / h)
    return [[0, h], [w, h], [w, h2], [w - w2, h2], [w - w2, 0], [0, 0]].map(([px, py]) => [px * s, py * s])
  }
  const [l, w] = sides
  const s = Math.min(W / l, H / w)
  return [[0, w], [l, w], [l, 0], [0, 0]].map(([px, py]) => [px * s, py * s])
}

/** Side lengths in drawing order (bottom first, going round). */
function edges(kind: Kind, sides: number[]): number[] {
  if (kind === 'tri') return [sides[2], sides[0], sides[1]]
  if (kind === 'lshape') { const [w, h, w2, h2] = sides; return [w, h - h2, w2, h2, w - w2, h] }
  const [l, w] = sides
  return [l, w, l, w]
}

/** A shape with its sides labeled. `show` lists which sides get a label; `lit` sides are drawn thick (walked). */
export function Shape({ kind, sides, unit, show, lit = [], hide }: { kind: Kind; sides: number[]; unit: string; show?: number[]; lit?: number[]; hide?: number }) {
  const pts = points(kind, sides)
  const e = edges(kind, sides)
  const w = Math.max(...pts.map(p => p[0])), h = Math.max(...pts.map(p => p[1]))
  const cx = w / 2, cy = h / 2
  const label = `${kind === 'lshape' ? 'L-shape' : kind === 'tri' ? 'triangle' : kind === 'square' ? 'square' : 'rectangle'} with sides ${e.map((x, i) => (i === hide ? 'unknown' : `${x} ${unit}`)).join(', ')}`
  return (
    <svg class="m23-perim" viewBox={`-34 -22 ${w + 68} ${h + 44}`} role="img" aria-label={label}>
      <path d={'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') + ' Z'} fill="#ffeab3" stroke={BROWN} stroke-width="2.5" stroke-linejoin="round" />
      {pts.map((p, i) => {
        const q = pts[(i + 1) % pts.length]
        const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2
        // Push each label outward from the middle of the shape.
        const dx = mx - cx, dy = my - cy, len = Math.hypot(dx, dy) || 1
        const on = !show || show.includes(i)
        return (
          <g key={i}>
            {lit.includes(i) && <path d={`M${p[0]} ${p[1]} L${q[0]} ${q[1]}`} stroke="#b9472d" stroke-width="6" stroke-linecap="round" />}
            {(on || i === hide) && <text x={mx + (dx / len) * 16} y={my + (dy / len) * 14 + 5} text-anchor="middle" font-size="14" font-weight="700" fill="currentColor" font-family="system-ui, sans-serif">{i === hide ? '?' : `${e[i]} ${unit}`}</text>}
          </g>
        )
      })}
    </svg>
  )
}

/** A rectangle drawn on a grid of unit squares, with no labels: count the unit sides around it. */
function Grid({ l, w }: { l: number; w: number }) {
  const s = 22, gl = l + 2, gw = w + 2
  return (
    <svg class="m23-perim" viewBox={`0 0 ${gl * s} ${gw * s}`} role="img" aria-label={`A rectangle ${l} squares long and ${w} squares wide on a grid`}>
      {range(gl + 1).map(i => <path key={'x' + i} d={`M${i * s} 0 V${gw * s}`} stroke="#d3c3a3" stroke-width="1" />)}
      {range(gw + 1).map(i => <path key={'y' + i} d={`M0 ${i * s} H${gl * s}`} stroke="#d3c3a3" stroke-width="1" />)}
      <rect x={s} y={s} width={l * s} height={w * s} fill="#ffc233" fill-opacity=".55" stroke={BROWN} stroke-width="3" />
    </svg>
  )
}

function make(skill: string, c: PerimContent): Item {
  const kind = pick(c.kinds)
  const unit = pick(c.units)
  const u = c.unitWords[unit]
  const ok = (v: number) => v > 0 && v < 1000
  if (kind === 'story') {
    const i = rand(0, c.stories.length - 1)
    const s = c.stories[i]
    const [lo, hi] = s.unit === 'm' ? [3, 25] : [8, 45]
    const sides = s.shape === 'tri' ? triangle(lo, hi) : s.shape === 'square' ? [rand(lo, hi)] : (() => { const a = rand(lo + 2, hi), b = rand(lo, a - 1); return [a, b] })()
    const [a, b = a, cc = 0] = sides
    const p = s.shape === 'tri' ? sum(sides) : s.shape === 'square' ? 4 * a : 2 * (a + b)
    const wrong = s.shape === 'square' ? [2 * a, a * a, 3 * a, a + a + a + a + a] : s.shape === 'tri' ? [a + b, b + cc, p + 1, p - 1] : [a + b, a * b, 2 * a + b, a + 2 * b]
    return { skill, key: `t${i}-${sides.join('-')}`, answer: p, options: choices(p, [...wrong, ...near(p, 2)], ok), data: { kind, sides, unit: s.unit, p, q: line({ en: s.en }, { name: pick(c.names), a, b, c: cc }) } satisfies D }
  }
  if (kind === 'grid') {
    const l = rand(3, 8), w = rand(2, Math.min(5, l))
    const p = 2 * (l + w)
    return { skill, key: `g${l}x${w}`, answer: p, options: choices(p, [l * w, p - 4, l + w, p + 2], ok), data: { kind, sides: [l, w], unit: 'cm', p, q: line(c.ask.grid) } satisfies D }
  }
  if (kind === 'tri') {
    const sides = triangle(3, 15), p = sum(sides)
    return { skill, key: `tri${sides.join('-')}${unit}`, answer: p, options: choices(p, [p - sides[0], p - sides[1], p + 1, p - 1, ...near(p, 2)], ok), data: { kind, sides, unit, p, q: line(c.ask.tri, { u }) } satisfies D }
  }
  if (kind === 'lshape') {
    const w = rand(6, 14), h = rand(5, 12), w2 = rand(2, w - 3), h2 = rand(2, h - 2)
    const p = 2 * (w + h)
    const e = edges(kind, [w, h, w2, h2])
    return { skill, key: `L${w}-${h}-${w2}-${h2}`, answer: p, options: choices(p, [p - e[3], p - e[2], w * h, p + 2, ...near(p, 2)], ok), data: { kind, sides: [w, h, w2, h2], unit, p, q: line(c.ask.lshape, { u }) } satisfies D }
  }
  if (kind === 'square') {
    const s = rand(2, 15), p = 4 * s
    return { skill, key: `sq${s}${unit}`, answer: p, options: choices(p, [2 * s, s * s, 3 * s, ...near(p)], v => ok(v) && v !== p), data: { kind, sides: [s, s], unit, p, q: line(c.ask.square, { u }) } satisfies D }
  }
  const l = rand(4, 15), w = rand(2, l - 1), p = 2 * (l + w)
  if (kind === 'missing') {
    return { skill, key: `m${l}x${w}${unit}`, answer: w, options: choices(w, [p - l, p / 2, p - 2 * l, w + 1, w - 1, ...near(w, 2)], v => v > 0 && v !== w && v < p), data: { kind, sides: [l, w], unit, p, hide: 1, q: line(c.ask.missing, { p, u }) } satisfies D }
  }
  return { skill, key: `r${l}x${w}${unit}`, answer: p, options: choices(p, [l + w, l * w, 2 * l + w, ...near(p, 2)], ok), data: { kind: 'rect', sides: [l, w], unit, p, q: line(c.ask.rect, { u }) } satisfies D }
}

export const perimEngine: Engine = {
  items: (skill, c: PerimContent, n) => fresh(n, () => make(skill.id, c)),
  Ask({ item, mode }) {
    const x = item.data as D
    const practice = mode === 'practice'
    if (x.kind === 'story') {
      const form: Kind = x.sides.length === 3 ? 'tri' : x.sides.length === 1 ? 'square' : 'rect'
      return <Q line={x.q}>{practice && <Shape kind={form} sides={x.sides.length === 1 ? [x.sides[0], x.sides[0]] : x.sides} unit={x.unit} />}</Q>
    }
    if (x.kind === 'grid') return <Q line={x.q}><Grid l={x.sides[0]} w={x.sides[1]} /></Q>
    if (x.kind === 'missing') return <Q line={x.q} big={`P = ${x.p} ${x.unit}`}><Shape kind="rect" sides={x.sides} unit={x.unit} show={[0]} hide={1} /></Q>
    // Rectangles and squares show only some sides in the test: opposite sides are equal.
    const show = practice ? undefined : x.kind === 'rect' ? [0, 1] : x.kind === 'square' ? [0] : undefined
    return <Q line={x.q} big={`P = ? ${x.unit}`}><Shape kind={x.kind} sides={x.sides} unit={x.unit} show={show} /></Q>
  },
  hint(item) {
    const x = item.data as D
    if (x.kind === 'grid') return 'Count the edges of the squares along the outside, not the squares.'
    if (x.kind === 'missing') return `Two lengths make ${2 * x.sides[0]}. The other two sides share what is left of ${x.p}.`
    if (x.kind === 'square') return 'A square has 4 equal sides. Add the side 4 times.'
    if (x.kind === 'rect') return 'Opposite sides of a rectangle are equal. Add all 4 sides.'
    return 'Go all the way around and add every side.'
  },
  text(item) {
    const x = item.data as D
    const s = x.sides
    if (x.kind === 'story') return x.q.en
    if (x.kind === 'grid') return `Perimeter of a rectangle ${s[0]} squares long and ${s[1]} squares wide (each square 1 cm):`
    if (x.kind === 'missing') return `Rectangle, perimeter ${x.p} ${x.unit}, length ${s[0]} ${x.unit}. Width:`
    if (x.kind === 'square') return `Perimeter of a square with sides of ${s[0]} ${x.unit}:`
    if (x.kind === 'rect') return `Perimeter of a rectangle ${s[0]} ${x.unit} by ${s[1]} ${x.unit}:`
    return `Perimeter, sides ${edges(x.kind, s).join(` ${x.unit}, `)} ${x.unit}:`
  },
  sheet: { how: 'Find the perimeter. Hanapin ang perimeter.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  speakOption: v => sayChoice(v),
  print(item) {
    const x = item.data as D
    if (x.kind === 'grid') return <span class="m23-print">Perimeter (each square 1 cm): <Grid l={x.sides[0]} w={x.sides[1]} /></span>
    return <>{perimEngine.text(item)}</>
  },
  Learn: PerimLearn,
}

/** Walk round a rectangle side by side, adding as you go; then the shortcuts for rectangles and squares. */
function PerimLearn({ content: c, focus, onDone }: { content: PerimContent; focus?: Item; onDone: () => void }) {
  const [{ l, w, unit }] = useState(() => {
    const x = focus?.data as D | undefined
    if (x && (x.kind === 'rect' || x.kind === 'missing')) return { l: x.sides[0], w: x.sides[1], unit: x.unit }
    const l = rand(5, 12)
    return { l, w: rand(2, l - 1), unit: pick(c.units) }
  })
  const [s] = useState(() => rand(3, 9))
  const [walked, setWalked] = useState<number[]>([])
  const [page, setPage] = useState(0)
  const e = [l, w, l, w]
  const done = walked.length === 4
  const u = c.unitWords[unit]
  if (page === 0) {
    return (
      <div class="stage">
        <Q line={line(c.learn.walk, { u })} />
        <Shape kind="rect" sides={[l, w]} unit={unit} lit={walked} />
        <div class="eq long">{walked.map(i => e[i]).join(' + ') || '…'}{done && ` = ${2 * (l + w)}`}</div>
        {!done && <button type="button" class="btn sun" onClick={() => setWalked([...walked, walked.length])}><ActionLabel text={c.learn.go} /></button>}
        {done && <Q line={line(c.learn.total, { p: 2 * (l + w), u })} />}
        <NextBtn ok={done} onClick={() => setPage(1)} />
      </div>
    )
  }
  return (
    <div class="stage">
      <Q line={line(c.learn.rule)} />
      <div class="m23-abc">
        <figure><Shape kind="rect" sides={[l, w]} unit={unit} /><figcaption>2 × ({l} + {w}) = {2 * (l + w)}</figcaption></figure>
        <figure><Shape kind="square" sides={[s, s]} unit={unit} show={[0]} /><figcaption>4 × {s} = {4 * s}</figcaption></figure>
      </div>
      <NextBtn ok last onClick={onDone} />
    </div>
  )
}
