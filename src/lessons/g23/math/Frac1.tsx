import { useCopy } from '../../../Language'
// Unit fractions (Grade 2): one half, one third, one fourth of a shape and of a set.
// Concrete: cut and shade a strip (like a bar of kakanin). Pictorial: shapes cut into equal parts, and
// things shared into equal groups. Abstract: 1/3, and 1/3 of 12 = 4. Equal parts are the whole idea, so
// unequal cuts appear as the wrong choices.
import { useState } from 'preact/hooks'
import { fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { choices, Frac, FracText, near, pick, Pile, Plates, Q, range, Strip, type Thing } from './kit'
import { line, sayChoice, type Line, type Say, type Val } from './talk'

type Kind = 'name' | 'pick' | 'set' | 'whole'
type Shape = 'circle' | 'rect' | 'square' | 'bar'
export interface FracName { en: string; fil: string; many: string }
export interface Frac1Content {
  dens: number[]
  kinds: Kind[]
  /** By denominator: "one third" / "sangkatlo", and "thirds". */
  names: Record<string, FracName>
  things: Thing[]
  ask: Record<Kind, Say>
  learn: { tap: Say; is: Say; equal: Say; set: Say }
}
interface Pict { shape: Shape; d: number; equal: boolean; shade: number }
interface D { kind: Kind; d: number; q: Line; pict?: Pict; picts?: Pict[]; n?: number; thing?: Thing; /** What to say when a fraction choice is tapped. */ said?: Record<string, string> }

const SHAPES: Shape[] = ['circle', 'rect', 'square', 'bar']
const UNEVEN: Record<number, number[]> = { 2: [0.32, 0.68], 3: [0.18, 0.3, 0.52], 4: [0.12, 0.2, 0.3, 0.38] }
const FILL = '#ffc233', EMPTY = '#fff6e0', LINE = '#6b3f12'

/** A shape cut into d parts (equal or not) with one part shaded. */
export function FracShape({ p, size = 96 }: { p: Pict; size?: number }) {
  const w = p.equal ? range(p.d).map(() => 1 / p.d) : UNEVEN[p.d]
  const s = { stroke: LINE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' as const }
  const label = `${p.shape} cut into ${p.d} ${p.equal ? 'equal' : 'unequal'} parts, one shaded`
  let body
  if (p.shape === 'circle') {
    let a0 = -Math.PI / 2
    body = w.map((f, i) => {
      const a1 = a0 + f * 2 * Math.PI
      const [x0, y0, x1, y1] = [50 + 44 * Math.cos(a0), 50 + 44 * Math.sin(a0), 50 + 44 * Math.cos(a1), 50 + 44 * Math.sin(a1)]
      const d = `M50 50 L${x0.toFixed(1)} ${y0.toFixed(1)} A44 44 0 ${f > 0.5 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`
      a0 = a1
      return <path key={i} d={d} fill={i === p.shade ? FILL : EMPTY} {...s} />
    })
  } else if (p.shape === 'square' && p.equal && p.d === 4) {
    body = range(4).map(i => <rect key={i} x={8 + (i % 2) * 42} y={8 + Math.floor(i / 2) * 42} width="42" height="42" fill={i === p.shade ? FILL : EMPTY} {...s} />)
  } else if (p.shape === 'square' && p.equal && p.d === 2) {
    body = [<path key={0} d="M8 8 L92 8 L8 92 Z" fill={p.shade === 0 ? FILL : EMPTY} {...s} />, <path key={1} d="M92 8 L92 92 L8 92 Z" fill={p.shade === 1 ? FILL : EMPTY} {...s} />]
  } else {
    // Strips: across a wide rectangle, down a tall bar, across a square.
    const [x, y, W, H, down] = p.shape === 'rect' ? [4, 24, 92, 52, false] : p.shape === 'bar' ? [30, 4, 40, 92, true] : [8, 8, 84, 84, false]
    let at = 0
    body = w.map((f, i) => {
      const r = down ? <rect key={i} x={x} y={y + at * H} width={W} height={f * H} fill={i === p.shade ? FILL : EMPTY} {...s} /> : <rect key={i} x={x + at * W} y={y} width={f * W} height={H} fill={i === p.shade ? FILL : EMPTY} {...s} />
      at += f
      return r
    })
  }
  return <svg class="m23-shape" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={label}>{body}</svg>
}

const LETTERS = ['A', 'B', 'C']
const fracVal = (k: Frac1Content, d: number): [Val, Val] => [{ text: `1/${d}`, parts: [[k.names[d].en, 'en']] }, { text: `1/${d}`, parts: [[k.names[d].fil, 'fil']] }]
const pict = (d: number, equal = true, shape: Shape = pick(SHAPES)): Pict => ({ shape: shape === 'square' && !equal ? 'rect' : shape, d, equal, shade: rand(0, d - 1) })

function make(skill: string, k: Frac1Content): Item {
  const kind = pick(k.kinds)
  const d = pick(k.dens)
  const [fe, ff] = fracVal(k, d)
  if (kind === 'name') {
    const p = pict(d)
    return { skill, key: `n${p.shape}${d}${p.shade}`, answer: `1/${d}`, options: shuffle(k.dens.map(x => `1/${x}`)), data: { kind, d, pict: p, q: line(k.ask.name), said: Object.fromEntries(k.dens.map(x => [`1/${x}`, k.names[x].en])) } satisfies D }
  }
  if (kind === 'pick') {
    const other = pick(k.dens.filter(x => x !== d))
    const picts = shuffle([pict(d), pict(d, false), pict(other)])
    const answer = LETTERS[picts.findIndex(p => p.equal && p.d === d)]
    return { skill, key: `p${d}${picts.map(p => p.shape[0] + p.d + (p.equal ? 'e' : 'u')).join('')}`, answer, options: LETTERS, data: { kind, d, picts, q: line(k.ask.pick, { frac: fe }, { frac: ff }) } satisfies D }
  }
  if (kind === 'whole') {
    const p = pict(d)
    return { skill, key: `w${d}${p.shape}`, answer: d, options: shuffle([...k.dens]), data: { kind, d, pict: p, q: line(k.ask.whole, { many: k.names[d].many }, { many: k.names[d].fil }) } satisfies D }
  }
  const m = rand(2, 5), n = d * m, thing = pick(k.things)
  return { skill, key: `s${d}-${n}-${thing.pic}`, answer: m, options: choices(m, [d, n - m, ...near(m)], v => v > 0 && v <= 20), data: { kind, d, n, thing, q: line(k.ask.set, { frac: fe, n, thing: thing.en }, { frac: ff, thing: thing.fil }) } satisfies D }
}

export const frac1Engine: Engine = {
  items: (skill, k: Frac1Content, n) => fresh(n, () => make(skill.id, k)),
  Ask({ item, mode }) {
    const x = item.data as D
    if (x.kind === 'pick') return <Q line={x.q}><div class="m23-abc">{x.picts!.map((p, i) => <figure key={i}><FracShape p={p} size={84} /><figcaption>{LETTERS[i]}</figcaption></figure>)}</div></Q>
    if (x.kind === 'set') return <Q line={x.q}>{mode === 'practice' ? <Plates thing={x.thing!} groups={Array(x.d).fill(x.n! / x.d)} alt={`${x.n} ${x.thing!.en} in ${x.d} equal groups`} /> : <Pile thing={x.thing!} n={x.n!} />}</Q>
    if (x.kind === 'whole') return <Q line={x.q}>{mode === 'practice' && <FracShape p={{ ...x.pict!, shade: -1 }} />}</Q>
    return <Q line={x.q}><FracShape p={x.pict!} size={120} /></Q>
  },
  hint(item) {
    const x = item.data as D
    if (x.kind === 'pick') return 'Look for parts that are all the same size. Then count the parts.'
    if (x.kind === 'set') return `Share them into ${x.d} equal groups. One group is the answer.`
    if (x.kind === 'whole') return `Count the equal parts that fill the whole shape.`
    return 'Count all the equal parts. That number goes on the bottom. One part is shaded.'
  },
  text(item) {
    const x = item.data as D
    if (x.kind === 'pick') return `Which shows 1/${x.d}? (A, B or C)`
    if (x.kind === 'set') return `1/${x.d} of ${x.n} ${x.thing!.en} =`
    if (x.kind === 'whole') return `How many 1/${x.d} parts make 1 whole?`
    return `What fraction is shaded? (${x.pict!.shape}, ${x.d} equal parts)`
  },
  sheet: { how: 'Write the fraction or the number. Isulat ang praksyon o ang bilang.', blank: true },
  input: it => (typeof it.answer === 'number' ? { say: true, type: 'number' } : {}),
  option: v => <FracText v={v} />,
  speakOption: (v, it) => {
    const said = (it.data as D).said?.[v]
    return said ? [said, 'en'] : sayChoice(v)
  },
  print(item) {
    const x = item.data as D
    if (x.kind === 'pick') return <span class="m23-print">Which shows 1/{x.d}? <span class="m23-dials">{x.picts!.map((p, i) => <span key={i}><FracShape p={p} size={64} />{LETTERS[i]}</span>)}</span></span>
    if (x.kind === 'name') return <span class="m23-print">What fraction is shaded? <FracShape p={x.pict!} size={56} /></span>
    return <>{frac1Engine.text(item)}</>
  },
  Learn: Frac1Learn,
}

/** Shade one part of strips cut into 2, 3 and 4; then equal against unequal parts; then a fraction of a set. */
function Frac1Learn({ content: k, focus, onDone }: { content: Frac1Content; focus?: Item; onDone: () => void }) {
  const { tr: copy } = useCopy()
  const f = focus?.data as D | undefined
  const [order] = useState(() => (f ? [f.d, ...k.dens.filter(d => d !== f.d)] : [...k.dens]))
  const [at, setAt] = useState(0)
  const [shaded, setShaded] = useState(false)
  const [page, setPage] = useState(0)
  const [set] = useState(() => {
    const d = f?.kind === 'set' ? f.d : pick(k.dens)
    return { d, n: f?.kind === 'set' ? f.n! : d * rand(2, 4), thing: f?.thing ?? pick(k.things) }
  })
  if (page === 0) {
    const d = order[at]
    const [fe, ff] = fracVal(k, d)
    const last = at === order.length - 1
    return (
      <div class="stage" key={at}>
        <Q line={line(k.learn.tap, { d })} />
        <Strip n={shaded ? 1 : 0} d={d} w={260} onTap={() => setShaded(true)} />
        {shaded && <><Frac n={1} d={d} big /><Q line={line(k.learn.is, { d, frac: fe }, { frac: ff })} /></>}
        <NextBtn ok={shaded} onClick={() => { if (last) setPage(1); else { setAt(at + 1); setShaded(false) } }} />
      </div>
    )
  }
  const { d, n, thing } = set
  const [fe, ff] = fracVal(k, d)
  return (
    <div class="stage">
      <Q line={line(k.learn.equal, { d, frac: fe }, { frac: ff })} />
      <div class="m23-abc">
        <figure><FracShape p={{ shape: 'rect', d, equal: true, shade: 0 }} size={92} /><figcaption>Equal parts: <Frac n={1} d={d} /></figcaption></figure>
        <figure><FracShape p={{ shape: 'rect', d, equal: false, shade: 0 }} size={92} /><figcaption>Not equal</figcaption></figure>
      </div>
      <Q line={line(k.learn.set, { frac: fe, n, m: n / d, thing: thing.en }, { frac: ff, thing: thing.fil })} />
      <Plates thing={thing} groups={Array(d).fill(n / d)} alt={`${n} ${thing.en} in ${d} equal groups`} />
      <div class="eq"><Frac n={1} d={d} /> {copy('of', 'sa')} {n} = {n / d}</div>
      <NextBtn ok last onClick={onDone} />
    </div>
  )
}
