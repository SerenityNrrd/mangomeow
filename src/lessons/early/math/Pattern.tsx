import { useCopy } from '../../../Language'
// AB patterns (Pre-K2): mangga, saging, mangga, saging … what comes next? Units are pictures, colors or shapes.
// Learn chants the pattern aloud, one touch per unit, then shows how to find the next one.
import { useState } from 'preact/hooks'
import { speakAll } from '../../../lib/speak'
import type { Lang } from '../../../lib/voice'
import { fresh, Pic, rand, shuffle, type Engine, type Item } from '../../parts'
import { Ball, Hear, NextBtn, pick, Shape, type Say, type ShapeId } from './kit'

/** One unit of a pattern. `fil` is its spoken name, for the chant. */
export interface Unit { id: string; fil: string; pic?: string; hex?: string; shape?: ShapeId }
export interface PatternContent {
  units: Unit[]
  /** How many units are shown before the "?". */
  len: [number, number]
  ask: Say
  learn: { intro: Say; next: Say }
}
interface Q { seq: Unit[]; units: Record<string, Unit>; ask: Say }

const kindOf = (u: Unit) => (u.pic ? 'pic' : u.hex && !u.shape ? 'color' : 'shape')

export function UnitView({ u, size = 44 }: { u: Unit; size?: number }) {
  if (u.pic) return <Pic name={u.pic} alt={u.id} size={size} />
  if (u.shape) return <Shape id={u.shape} hex={u.hex} size={size} label={u.id} />
  return <Ball hex={u.hex!} label={u.id} size={size * 0.85} />
}

/** Any two different units of the same kind (two fruits, two colors, two shapes) make an AB pattern. */
function randomPair(k: PatternContent): [string, string] {
  const kind = pick([...new Set(k.units.map(kindOf))])
  const [a, b] = shuffle(k.units.filter(u => kindOf(u) === kind))
  return [a.id, b.id]
}

function make(k: PatternContent, pair: [string, string], len: number) {
  const by = Object.fromEntries(k.units.map(u => [u.id, u]))
  const [a, b] = pair.map(id => by[id])
  const seq = Array.from({ length: len + 1 }, (_, i) => (i % 2 ? b : a))
  const c = pick(k.units.filter(u => u.id !== a.id && u.id !== b.id && kindOf(u) === kindOf(a)))
  return { seq, options: shuffle([a.id, b.id, c.id]), units: { [a.id]: a, [b.id]: b, [c.id]: c } }
}

export const patternEngine: Engine = {
  items: (skill, k: PatternContent, n) => fresh(n, () => {
    const pair = randomPair(k), len = rand(k.len[0], k.len[1])
    const { seq, options, units } = make(k, pair, len)
    const next = seq[len]
    return { skill: skill.id, key: `${pair.join('-')}-${len}`, options, answer: next.id, data: { seq: seq.slice(0, len), units, ask: k.ask } satisfies Q }
  }),
  Ask({ item, mode }) {
    const q = item.data as Q
    const practice = mode === 'practice'
    return (
      <>
        <Hear say={q.ask} />
        {/* Practice: each AB is boxed together, and touching a unit says its name, so the beat can be heard. */}
        <div class={'em-seq' + (practice ? ' grouped' : '')}>
          {q.seq.map((u, i) => practice
            ? <button key={i} class={'em-u' + (i % 2 ? ' b' : ' a')} onClick={() => speakAll([[u.fil, 'fil']])}><UnitView u={u} /></button>
            : <span key={i} class="em-u"><UnitView u={u} /></span>)}
          <span class="em-u q" role="img" aria-label="What comes next?">?</span>
        </div>
      </>
    )
  },
  hint: item => { const q = item.data as Q; return `Say it aloud: ${q.seq.map(u => u.fil).join(', ')}, … What do you say next?` },
  text: item => { const q = item.data as Q; return `${q.seq.map(u => u.id).join(', ')}, … what comes next?` },
  sheet: { how: 'Print in color. Circle what comes next. Bilugan ang susunod.', blank: false },
  option: (v, item) => <UnitView u={(item.data as Q).units[v as string]} size={50} />,
  print: item => {
    const q = item.data as Q
    return (
      <span class="em-print">
        {q.seq.map((u, i) => <UnitView key={i} u={u} size={26} />)}<b>?</b>
        <span class="em-circle">{item.options.map(o => <UnitView key={o} u={q.units[o as string]} size={26} />)}</span>
      </span>
    )
  },
  Learn: PatternLearn,
}

/** Chant a pattern one touch at a time, then touch the "?" to see and hear what comes next. */
function PatternLearn({ content: k, focus, onDone }: { content: PatternContent; focus?: Item; onDone: () => void }) {
  const { tr: copy } = useCopy()
  const f = focus?.data as Q | undefined
  const [seq] = useState(() => {
    const pair: [string, string] = f ? [f.seq[0].id, f.seq[1].id] : randomPair(k)
    return make(k, pair, 6).seq
  })
  const [said, setSaid] = useState(0)
  const [step, setStep] = useState(0)
  const shown = seq.slice(0, 6)
  const chant = (upTo: number) => speakAll(seq.slice(0, upTo).map(u => [u.fil, 'fil'] as [string, Lang]))
  if (step === 0) {
    return (
      <div class="stage">
        <Hear say={k.learn.intro} />
        <div class="em-seq grouped">
          {shown.map((u, i) => (
            <button key={i} class={'em-u' + (i % 2 ? ' b' : ' a') + (i < said ? ' on' : '')} disabled={i !== said} onClick={() => { speakAll([[u.fil, 'fil']]); setSaid(said + 1) }}>
              <UnitView u={u} />
            </button>
          ))}
        </div>
        {said === shown.length && <button class="btn alt" onClick={() => chant(6)}>{copy('Say it all · Sabihin lahat', 'Sabihin lahat')}</button>}
        <NextBtn ok={said === shown.length} onClick={() => setStep(1)} />
      </div>
    )
  }
  return (
    <div class="stage">
      <Hear say={k.learn.next} />
      <div class="em-seq grouped">
        {shown.map((u, i) => <span key={i} class={'em-u' + (i % 2 ? ' b' : ' a')}><UnitView u={u} /></span>)}
        {step === 2
          ? <span class="em-u a on"><UnitView u={seq[6]} /></span>
          : <button class="em-u q" aria-label="Show what comes next" onClick={() => { setStep(2); chant(7) }}>?</button>}
      </div>
      <NextBtn ok={step === 2} last onClick={onDone} />
    </div>
  )
}
