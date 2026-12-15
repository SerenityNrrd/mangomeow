// Equivalent fractions and comparing fractions (Grade 3), with fraction strips.
// Concrete: shade parts of a strip until it matches another strip. Pictorial: strips one above the other.
// Abstract: 1/2 = 2/4, and 3/8 < 5/8, 1/3 > 1/5. "Same" is always a choice, so equal fractions are caught too.
import { useState } from 'preact/hooks'
import { fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { choices, Frac, FracText, near, pick, Q, Strip } from './kit'
import { line, nums, sayChoice, type Line, type Say, type Val } from './talk'

type Kind = 'equiv' | 'missing' | 'compare'
export interface Frac2Content {
  dens: number[]
  kinds: Kind[]
  /** By denominator: "third", "thirds". */
  names: Record<string, { one: string; many: string }>
  ask: { equiv: Say; missing: Say; greater: Say; less: Say }
  /** The "they are equal" choice. */
  same: string
  learn: { wall: Say; match: Say; sameDen: Say; sameNum: Say }
}
type F = [number, number]
interface D { kind: Kind; q: Line; f: F; g?: F; most?: boolean }

const str = ([n, d]: F) => `${n}/${d}`
const eq = ([a, b]: F, [c, d]: F) => a * d === b * c
const fv = (k: Frac2Content, [n, d]: F): Val => ({ text: str([n, d]), parts: [...nums(n), [n === 1 ? k.names[d].one : k.names[d].many, 'en']] })

/** A fraction a/b and a multiplier k, so that a·k / b·k is still in the lesson's denominators. */
function base(k: Frac2Content): [F, number] {
  for (;;) {
    const b = pick(k.dens.filter(d => d <= 5)), a = rand(1, b - 1), m = rand(2, 5)
    if (k.dens.includes(b * m)) return [[a, b], m]
  }
}
const proper = ([n, d]: F) => n > 0 && n < d

function make(skill: string, k: Frac2Content): Item {
  const kind = pick(k.kinds)
  if (kind === 'equiv') {
    const [f, m] = base(k)
    const answer = str([f[0] * m, f[1] * m])
    // Adding the same number to top and bottom, multiplying only one of them, one part off.
    const wrong: F[] = [[f[0] + m - 1, f[1] + m - 1], [f[0], f[1] * m], [f[0] * m + 1, f[1] * m], [f[0] * m - 1, f[1] * m], [f[0] + 1, f[1] * m]]
    return { skill, key: `e${str(f)}-${m}`, answer, options: choices(answer, shuffle(wrong.filter(w => proper(w) && !eq(w, f))).map(str)), data: { kind, f, g: [f[0] * m, f[1] * m], q: line(k.ask.equiv, { f: fv(k, f) }) } satisfies D }
  }
  if (kind === 'missing') {
    const [f, m] = base(k)
    const g: F = [f[0] * m, f[1] * m]
    const wrong = [f[0] + g[1] - f[1], g[0] + 1, g[0] - 1, m, g[1] - g[0], ...near(g[0])]
    return { skill, key: `m${str(f)}-${m}`, answer: g[0], options: choices(g[0], wrong, v => v > 0 && v < g[1] && v !== g[0]), data: { kind, f, g, q: line(k.ask.missing, { f: fv(k, f), many: k.names[g[1]].many }, { many: { text: k.names[g[1]].many, parts: [[k.names[g[1]].many, 'en']] } }) } satisfies D }
  }
  // Compare: same bottom number, same top number, or two names for the same amount.
  const type = rand(0, 9)
  let f: F, g: F
  if (type < 4) { const d = pick(k.dens.filter(x => x >= 3)); const [x, y] = shuffle(Array.from({ length: d - 1 }, (_, i) => i + 1)); f = [x, d]; g = [y, d] }
  else if (type < 8) { const [d1, d2] = shuffle(k.dens).slice(0, 2); const n = rand(1, Math.min(d1, d2) - 1); f = [n, d1]; g = [n, d2] }
  else { const [b, m] = base(k); f = b; g = [b[0] * m, b[1] * m]; if (Math.random() < 0.5) [f, g] = [g, f] }
  const most = Math.random() < 0.65
  const answer = eq(f, g) ? k.same : (f[0] / f[1] > g[0] / g[1]) === most ? str(f) : str(g)
  return { skill, key: `c${str(f)}${str(g)}${most}`, answer, options: shuffle([str(f), str(g), k.same]), data: { kind, f, g, most, q: line(most ? k.ask.greater : k.ask.less, { f: fv(k, f), g: fv(k, g) }) } satisfies D }
}

export const frac2Engine: Engine = {
  items: (skill, k: Frac2Content, n) => fresh(n, () => make(skill.id, k)),
  Ask({ item, mode }) {
    const x = item.data as D
    const practice = mode === 'practice'
    const strips = (fs: F[]) => <div class="m23-strips">{fs.map((f, i) => <Strip key={i} n={f[0]} d={f[1]} w={240} label={str(f)} />)}</div>
    if (x.kind === 'equiv') return <Q line={x.q}><div class="eq"><Frac n={x.f[0]} d={x.f[1]} big /></div>{practice && strips([x.f])}</Q>
    if (x.kind === 'missing') return <Q line={x.q}><div class="eq m23-fraceq"><Frac n={x.f[0]} d={x.f[1]} big /> = <Frac n="?" d={x.g![1]} big /></div>{practice && <div class="m23-strips"><Strip n={x.f[0]} d={x.f[1]} w={240} /><Strip n={0} d={x.g![1]} w={240} /></div>}</Q>
    return <Q line={x.q}><div class="eq m23-fraceq"><Frac n={x.f[0]} d={x.f[1]} big /> <small>or</small> <Frac n={x.g![0]} d={x.g![1]} big /></div>{practice && strips([x.f, x.g!])}</Q>
  },
  hint(item) {
    const x = item.data as D
    if (x.kind === 'compare') {
      if (x.f[1] === x.g![1]) return 'The parts are the same size. More parts is more.'
      if (x.f[0] === x.g![0]) return 'The same number of parts, but cut into more parts makes each part smaller.'
      return 'Draw both strips the same length and compare the shaded parts.'
    }
    const m = x.g![1] / x.f[1]
    return `The bottom number went from ${x.f[1]} to ${x.g![1]}: times ${m}. Do the same to the top number.`
  },
  text(item) {
    const x = item.data as D
    if (x.kind === 'equiv') return `Equal to ${str(x.f)}:`
    if (x.kind === 'missing') return `${str(x.f)} = ___/${x.g![1]}`
    return `${x.most ? 'Greater' : 'Less'}: ${str(x.f)} or ${str(x.g!)}?`
  },
  sheet: { how: 'Write the fraction or the number. Isulat ang praksyon o ang bilang.', blank: true },
  input: it => (typeof it.answer === 'number' ? { say: true, type: 'number' } : {}),
  option: v => <FracText v={v} />,
  speakOption: v => sayChoice(v),
  Learn: Frac2Learn,
}

/** Shade a strip until it matches another (equivalent), then compare strips with the same bottom or top number. */
function Frac2Learn({ content: k, focus, onDone }: { content: Frac2Content; focus?: Item; onDone: () => void }) {
  const [ex] = useState(() => {
    const x = focus?.data as D | undefined
    if (x && x.kind !== 'compare') return { f: x.f, g: x.g! }
    const [f, m] = base(k)
    return { f, g: [f[0] * m, f[1] * m] as F }
  })
  const [cmp] = useState(() => ({ d: pick(k.dens.filter(x => x >= 4)), pair: shuffle(k.dens).slice(0, 2).sort((a, b) => a - b) }))
  const [n, setN] = useState(0)
  const [page, setPage] = useState(0)
  const done = n === ex.g[0]
  if (page === 0) {
    return (
      <div class="stage">
        <Q line={line(k.learn.wall, { f: fv(k, ex.f), many: k.names[ex.g[1]].many })} />
        <div class="m23-strips">
          <Strip n={ex.f[0]} d={ex.f[1]} w={260} label={str(ex.f)} />
          <Strip n={n} d={ex.g[1]} w={260} label={`${n}/${ex.g[1]}`} onTap={i => setN(i + 1 === n ? i : i + 1)} />
        </div>
        {done && <Q line={line(k.learn.match, { f: fv(k, ex.f), g: fv(k, ex.g) })} big={`${str(ex.f)} = ${str(ex.g)}`} />}
        <NextBtn ok={done} onClick={() => setPage(1)} />
      </div>
    )
  }
  const { d, pair: [d1, d2] } = cmp
  return (
    <div class="stage">
      <Q line={line(k.learn.sameDen, { f: fv(k, [1, d]), g: fv(k, [3, d]) })} />
      <div class="m23-strips"><Strip n={1} d={d} w={240} label={`1/${d}`} /><Strip n={3} d={d} w={240} label={`3/${d}`} /></div>
      <Q line={line(k.learn.sameNum, { f: fv(k, [1, d1]), g: fv(k, [1, d2]) })} />
      <div class="m23-strips"><Strip n={1} d={d1} w={240} label={`1/${d1}`} /><Strip n={1} d={d2} w={240} label={`1/${d2}`} /></div>
      <NextBtn ok last onClick={onDone} />
    </div>
  )
}
