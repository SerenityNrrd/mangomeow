// College entrance readiness, abstract reasoning: figure series, 3 × 3 figure matrices and mirror images,
// all drawn as SVG from a few numbers (number of sides, dots, an arrow's turn, a marker's corner, shading).
// Choices are the letters A to D, each drawn with its figure, so "It is C" reads well after a test answer.
import type { JSX } from 'preact'
import type { Item } from '../parts'
import { shuffle } from '../parts'
import { build, pick, Q, rint } from './kit'

/** One figure. Every field is optional; a figure draws only what it has. */
export interface Fig { sides?: number; dots?: number; arrow?: number; fill?: number; corner?: number; flag?: number; mirror?: boolean; quad?: number; qdot?: number }
type Kind = 'rot' | 'count' | 'matrix' | 'mirror' | 'quad'
const KINDS: Kind[] = ['rot', 'count', 'matrix', 'matrix', 'mirror', 'quad']
const TAG: Record<Kind, string> = { rot: 'Figure series', count: 'Figure series', matrix: 'Figure matrix', mirror: 'Mirror images', quad: 'Figure series' }
interface D { kind: Kind; ask: string; seq?: Fig[]; grid?: (Fig | null)[]; figs: Fig[]; rules: string[]; tip: string }

const LETTERS = ['A', 'B', 'C', 'D']
const keyOf = (f: Fig) => JSON.stringify(Object.keys(f).sort().map(k => [k, (f as any)[k]]))
const mod = (a: number, m: number) => ((a % m) + m) % m
const FILLS = ['#fffaee', '#ffd77a', '#c98a2a']
const FILL_NAME = ['empty', 'light', 'dark']
const SHAPE_NAME: Record<number, string> = { 0: 'circle', 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon' }
const CORNER = ['top left', 'top right', 'bottom right', 'bottom left']
const BROWN = '#6b3f12'

/** Puts the right figure and three wrong ones (all different) under the letters A to D. */
function lettered(right: Fig, wrong: Fig[], fill: () => Fig): { figs: Fig[]; answer: string } {
  const seen = new Set([keyOf(right)])
  const out = [right]
  for (const w of [...wrong, ...Array.from({ length: 30 }, fill)]) {
    if (out.length === 4) break
    const k = keyOf(w)
    if (!seen.has(k)) { seen.add(k); out.push(w) }
  }
  const figs = shuffle(out)
  return { figs, answer: LETTERS[figs.indexOf(right)] }
}

function make(skillId: string, c: any, want?: string): Item {
  const pool = ((c?.kinds as Kind[] | undefined) ?? KINDS).filter(k => KINDS.includes(k))
  const kind: Kind = KINDS.includes(want as Kind) ? (want as Kind) : pick(pool.length ? pool : KINDS)
  const item = (key: string, answer: string, d: Omit<D, 'kind'>): Item => ({ skill: skillId, key: kind + ':' + key, answer, options: LETTERS.slice(0, d.figs.length), data: { kind, ...d } satisfies D })

  if (kind === 'rot') {
    const step = pick([45, 90, 135, -45, -90]), a0 = pick([0, 45, 90, 135, 180, 225, 270, 315])
    const sides = pick([0, 4, 6])
    const withCorner = Math.random() < 0.6
    const cStep = pick([1, -1]), c0 = rint(0, 3)
    const f = (i: number): Fig => ({ sides, arrow: mod(a0 + step * i, 360), ...(withCorner ? { corner: mod(c0 + cStep * i, 4) } : {}) })
    const right = f(4)
    const wrong: Fig[] = [
      { ...right, arrow: mod(right.arrow! + step, 360) },
      { ...right, arrow: mod(right.arrow! + 180, 360) },
      ...(withCorner ? [{ ...right, corner: mod(right.corner! + 2, 4) }, { ...right, corner: mod(right.corner! - cStep, 4) }, { ...right, arrow: mod(right.arrow! - step, 360), corner: mod(right.corner! + 1, 4) }] : [{ ...right, arrow: mod(right.arrow! - step, 360) }, { ...right, arrow: mod(right.arrow! + 90, 360) }]),
    ]
    const { figs, answer } = lettered(right, withCorner ? shuffle(wrong) : wrong, () => ({ ...right, arrow: 45 * rint(0, 7) }))
    const turn = `The arrow turns ${Math.abs(step)}° ${step > 0 ? 'clockwise' : 'counterclockwise'} each step.`
    return item(`${step},${a0},${sides},${withCorner ? `${cStep},${c0}` : ''}`, answer, {
      ask: 'Which figure comes next in the series?', seq: [0, 1, 2, 3].map(f), figs,
      rules: [turn, ...(withCorner ? [`The small square moves one corner ${cStep > 0 ? 'clockwise' : 'counterclockwise'} each step: next it is ${CORNER[right.corner!]}.`] : []), `So the next figure is ${answer}.`],
      tip: 'Follow one part of the figure at a time: first the arrow, then the small square.',
    })
  }
  if (kind === 'count') {
    const t = rint(0, 2)
    let f: (i: number) => Fig, rules: string[]
    if (t === 0) {
      const s0 = rint(3, 4), fl = rint(0, 2)
      f = i => ({ sides: s0 + i, fill: fl })
      rules = [`The shape gains one side each step: ${[0, 1, 2, 3].map(i => SHAPE_NAME[s0 + i]).join(', ')}, …`, `Next: ${SHAPE_NAME[s0 + 4]} (${s0 + 4} sides).`]
    } else if (t === 1) {
      const sh = pick([0, 4, 6]), d0 = rint(0, 2), fl = [0, 1]
      f = i => ({ sides: sh, dots: d0 + i, fill: fl[i % 2] })
      rules = ['One more dot each step.', 'The shading takes turns: empty, light, empty, light, …', `Next: ${d0 + 4} dots, ${FILL_NAME[fl[0]]}.`]
    } else {
      const shapes = shuffle([0, 3, 4]).slice(0, 2), dd = pick([1, 2]), d0 = dd === 2 ? 1 : rint(1, 3)
      f = i => ({ sides: shapes[i % 2], dots: Math.min(d0 + dd * i, 9) })
      rules = [`The shape takes turns: ${SHAPE_NAME[shapes[0]]}, ${SHAPE_NAME[shapes[1]]}, …`, `The dots go up by ${dd} each step.`, `Next: a ${SHAPE_NAME[shapes[0]]} with ${Math.min(d0 + 4 * dd, 9)} dots.`]
    }
    const right = f(4)
    const wrong: Fig[] = [f(3), { ...right, dots: right.dots !== undefined ? right.dots + 1 : undefined, sides: right.dots === undefined ? right.sides! + 1 : right.sides }, { ...f(5) }, { ...right, fill: right.fill !== undefined ? mod(right.fill + 1, 3) : undefined, sides: right.fill === undefined ? f(3).sides : right.sides }]
    const clean = (x: Fig) => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined)) as Fig
    const { figs, answer } = lettered(right, wrong.map(clean), () => clean({ ...right, dots: right.dots !== undefined ? rint(1, 8) : undefined, sides: right.dots === undefined ? rint(3, 8) : right.sides }))
    return item(`${t}|${keyOf(f(0))}|${keyOf(f(1))}`, answer, { ask: 'Which figure comes next in the series?', seq: [0, 1, 2, 3].map(f), figs, rules: [...rules, `That is figure ${answer}.`], tip: 'Count the sides and the dots in each figure, and check the shading.' })
  }
  if (kind === 'matrix') {
    const shapes = shuffle([0, 3, 4, 6]).slice(0, 3)
    const latin = Math.random() < 0.5
    const third = shuffle([0, 1, 2])
    const cell = (r: number, col: number): Fig => latin
      ? { sides: shapes[mod(r + col, 3)], fill: third[mod(r + 2 * col, 3)] }
      : { sides: shapes[r], dots: col + 1 + (third[0] === 0 ? 0 : 1) }
    const miss = latin ? rint(0, 8) : pick([2, 5, 8, 7, 6])
    const r = Math.floor(miss / 3), col = miss % 3
    const right = cell(r, col)
    const grid = Array.from({ length: 9 }, (_, i) => (i === miss ? null : cell(Math.floor(i / 3), i % 3)))
    const wrong: Fig[] = latin
      ? [{ ...right, fill: mod(right.fill! + 1, 3) }, { ...right, sides: shapes[mod(shapes.indexOf(right.sides!) + 1, 3)] }, { sides: shapes[mod(shapes.indexOf(right.sides!) + 2, 3)], fill: mod(right.fill! + 2, 3) }]
      : [{ ...right, dots: right.dots! + 1 }, { ...right, sides: shapes[mod(r + 1, 3)] }, { sides: shapes[mod(r + 2, 3)], dots: Math.max(1, right.dots! - 1) }]
    const { figs, answer } = lettered(right, wrong, () => ({ ...right, ...(latin ? { fill: rint(0, 2) } : { dots: rint(1, 5) }) }))
    const rules = latin
      ? ['Every shape appears once in each row and once in each column.', 'The shading works the same way: empty, light and dark appear once in every row and column.', `The missing figure is a ${FILL_NAME[right.fill!]} ${SHAPE_NAME[right.sides!]}: figure ${answer}.`]
      : ['Across a row, the shape stays the same and the dots go up by one.', 'Down a column, the number of dots stays the same.', `The missing figure is a ${SHAPE_NAME[right.sides!]} with ${right.dots} dots: figure ${answer}.`]
    return item(`${latin}|${shapes}|${third}|${miss}`, answer, { ask: 'Which figure completes the matrix?', grid, figs, rules, tip: latin ? 'Check what each row and column is missing: one shape and one shading.' : 'Look across the rows, then down the columns.' })
  }
  if (kind === 'mirror') {
    const rots = shuffle([0, 90, 180, 270])
    const odd = rint(0, 3)
    const figs: Fig[] = rots.map((r, i) => ({ flag: r, ...(i === odd ? { mirror: true } : {}) }))
    return item(`${rots}|${odd}`, LETTERS[odd], {
      ask: 'Three of these are the same figure, only turned. Which one is a mirror image (flipped)?', figs,
      rules: ['Turn each figure in your mind until the pole stands up.', 'In three of them the flag points the same way and the foot is on the same side.', `In ${LETTERS[odd]} the flag and the foot are on the other side: it is flipped, not turned.`],
      tip: 'Turning never changes which side the flag is on. Flipping does.',
    })
  }
  const qStep = pick([1, -1]), dStep = -qStep * pick([1, 2])
  const q0 = rint(0, 3), d0 = rint(0, 3)
  const f = (i: number): Fig => ({ quad: mod(q0 + qStep * i, 4), qdot: mod(d0 + dStep * i, 4) })
  const right = f(4)
  const wrong: Fig[] = [{ ...right, quad: mod(right.quad! + qStep, 4) }, { ...right, qdot: mod(right.qdot! + 2, 4) }, { quad: right.qdot!, qdot: right.quad! }, { quad: mod(right.quad! + 2, 4), qdot: mod(right.qdot! + 1, 4) }]
  const { figs, answer } = lettered(right, wrong, () => ({ quad: rint(0, 3), qdot: rint(0, 3) }))
  const way = (s: number) => (s > 0 ? 'clockwise' : 'counterclockwise')
  return item(`${qStep},${dStep},${q0},${d0}`, answer, {
    ask: 'Which figure comes next in the series?', seq: [0, 1, 2, 3].map(f), figs,
    rules: [`The dark quarter moves one place ${way(qStep)} each step.`, `The dot moves ${Math.abs(dStep)} place${Math.abs(dStep) > 1 ? 's' : ''} ${way(dStep)} each step.`, `So next the dark quarter is ${CORNER[right.quad!]} and the dot is ${CORNER[right.qdot!]}: figure ${answer}.`],
    tip: 'Follow the dark quarter and the dot separately. They may move different ways.',
  })
}

const DOTS: [number, number][][] = [
  [], [[50, 50]], [[38, 50], [62, 50]], [[50, 38], [38, 60], [62, 60]], [[38, 38], [62, 38], [38, 62], [62, 62]],
  [[38, 38], [62, 38], [50, 50], [38, 62], [62, 62]], [[38, 36], [62, 36], [38, 50], [62, 50], [38, 64], [62, 64]],
  [[38, 36], [62, 36], [38, 50], [50, 50], [62, 50], [38, 64], [62, 64]], [[38, 36], [50, 36], [62, 36], [38, 52], [62, 52], [38, 66], [50, 66], [62, 66]],
  [[38, 36], [50, 36], [62, 36], [38, 50], [50, 50], [62, 50], [38, 64], [50, 64], [62, 64]],
]

function polygon(n: number, r = 36) {
  const start = n % 2 ? -90 : -90 + 180 / n
  return Array.from({ length: n }, (_, i) => { const a = ((start + (360 * i) / n) * Math.PI) / 180; return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}` }).join(' ')
}

function describe(f: Fig): string {
  const p: string[] = []
  if (f.flag !== undefined) p.push(`flag turned ${f.flag}°${f.mirror ? ', flipped' : ''}`)
  if (f.quad !== undefined) p.push(`dark quarter ${CORNER[f.quad]}, dot ${CORNER[f.qdot ?? 0]}`)
  if (f.sides !== undefined) p.push(`${f.fill !== undefined ? FILL_NAME[f.fill] + ' ' : ''}${SHAPE_NAME[f.sides] ?? f.sides + '-sided shape'}`)
  if (f.dots) p.push(`${f.dots} dot${f.dots > 1 ? 's' : ''}`)
  if (f.arrow !== undefined) p.push(`arrow pointing ${f.arrow}° from up`)
  if (f.corner !== undefined) p.push(`small square ${CORNER[f.corner]}`)
  return p.join(', ')
}

/** Draws a figure on a cream tile, so it reads the same in light, dark and high-contrast modes. */
export function FigSvg({ f, size = 64 }: { f: Fig; size?: number }) {
  const parts: JSX.Element[] = []
  const fill = FILLS[f.fill ?? 0]
  if (f.sides !== undefined) parts.push(f.sides === 0 ? <circle key="s" cx="50" cy="50" r="36" fill={fill} stroke={BROWN} stroke-width="3" /> : <polygon key="s" points={polygon(f.sides)} fill={fill} stroke={BROWN} stroke-width="3" stroke-linejoin="round" />)
  if (f.dots) DOTS[Math.min(f.dots, 9)].forEach(([x, y], i) => parts.push(<circle key={'d' + i} cx={x} cy={y} r="5" fill={f.fill === 2 ? '#fffaee' : BROWN} stroke={BROWN} stroke-width="1.5" />))
  if (f.arrow !== undefined) parts.push(<g key="a" transform={`rotate(${f.arrow} 50 50)`}><path d="M50 72 V30" stroke={BROWN} stroke-width="5" stroke-linecap="round" /><path d="M38 38 L50 22 L62 38 Z" fill={BROWN} /></g>)
  if (f.corner !== undefined) { const [x, y] = [[4, 4], [84, 4], [84, 84], [4, 84]][f.corner]; parts.push(<rect key="c" x={x} y={y} width="12" height="12" fill={BROWN} />) }
  if (f.quad !== undefined) {
    const at = [[14, 14], [50, 14], [50, 50], [14, 50]]
    const [qx, qy] = at[f.quad], [dx, dy] = at[f.qdot ?? 0]
    parts.push(<g key="q"><rect x="14" y="14" width="72" height="72" fill="#fffaee" stroke={BROWN} stroke-width="3" /><rect x={qx} y={qy} width="36" height="36" fill="#c98a2a" stroke={BROWN} stroke-width="2" /><path d="M50 14 V86 M14 50 H86" stroke={BROWN} stroke-width="2" /><circle cx={dx + 18} cy={dy + 18} r="8" fill="#ffc233" stroke={BROWN} stroke-width="2.5" /></g>)
  }
  if (f.flag !== undefined) {
    parts.push(
      <g key="f" transform={`rotate(${f.flag} 50 50)${f.mirror ? ' translate(100 0) scale(-1 1)' : ''}`}>
        <path d="M42 80 V20" stroke={BROWN} stroke-width="5" stroke-linecap="round" />
        <path d="M44 21 L72 31 L44 42 Z" fill="#f08a6c" stroke={BROWN} stroke-width="2.5" stroke-linejoin="round" />
        <path d="M42 80 H58" stroke={BROWN} stroke-width="5" stroke-linecap="round" />
        <circle cx="62" cy="58" r="5" fill="#ffc233" stroke={BROWN} stroke-width="2" />
      </g>,
    )
  }
  return (
    <svg class="shs-fig" viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={describe(f)}>
      <rect x="1" y="1" width="98" height="98" rx="10" fill="#fffaee" stroke="#d3c3a3" stroke-width="2" />
      {parts}
    </svg>
  )
}

function Question({ d, size = 56 }: { d: D; size?: number }) {
  return (
    <>
      {d.seq && (
        <div class="shs-figrow" role="group" aria-label="The series so far">
          {d.seq.map((f, i) => <FigSvg key={i} f={f} size={size} />)}
          <span class="shs-figq" aria-label="next figure">?</span>
        </div>
      )}
      {d.grid && (
        <div class="shs-grid" role="group" aria-label="3 by 3 matrix with one figure missing">
          {d.grid.map((f, i) => (f ? <FigSvg key={i} f={f} size={size} /> : <span key={i} class="shs-figq" aria-label="missing figure">?</span>))}
        </div>
      )}
    </>
  )
}

export const abstractEngine = build({
  make: (skill, c, kind) => make(skill.id, c, kind),
  Body: ({ item }) => {
    const d = item.data as D
    return <Q tag={TAG[d.kind]}><Question d={d} /><p class="shs-stem">{d.ask}</p></Q>
  },
  steps: it => (it.data as D).rules,
  hint: it => (it.data as D).tip,
  text: it => {
    const d = it.data as D
    const seq = d.seq ? ` Series: ${d.seq.map(describe).join(' | ')}.` : ''
    return `${d.ask}${seq}`
  },
  sheet: { how: 'Look at the figures. Write the letter of the answer.', blank: false },
  option: (v, it) => {
    const d = it.data as D
    const f = d.figs[LETTERS.indexOf(String(v))]
    return <span class="shs-figopt">{f && <FigSvg f={f} size={60} />}<b>{v}</b></span>
  },
  print: it => {
    const d = it.data as D
    return (
      <span class="shs-print">
        <Question d={d} size={44} />
        <span>{d.ask}</span>
        <span class="shs-popts">{d.figs.map((f, i) => <span key={i} class="shs-figopt"><b>{LETTERS[i]}</b><FigSvg f={f} size={44} /></span>)}</span>
      </span>
    )
  },
})
