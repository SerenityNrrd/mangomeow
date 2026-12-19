import { useCopy } from '../../../Language'
// Word problems with bar models (Grade 2): joining, taking away, a missing part, and comparing
// (more, fewer, how many more). Stories come from the pack with random names, things and numbers.
// Practice draws the bar model; the unit test gives only the story, so the child chooses the operation.
import { useState } from 'preact/hooks'
import { fresh, rand, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { noCarry, smallFromBig } from './AddSub'
import { choices, near, pick, Q, type Thing } from './kit'
import { fill, fmt, line, sayChoice, type Line, type Say } from './talk'

type Kind = 'join' | 'sep' | 'part' | 'more' | 'fewer' | 'diff'
export interface Story { kind: Kind; en: string; /** Bar labels when the story has no names ("red jeepney"). */ who?: [string, string] }
export interface BarContent {
  max: number
  kinds: Kind[]
  stories: Story[]
  names: string[]
  things: Thing[]
  /** A short question in Filipino for each kind, under the English story. */
  cue: Record<Kind, string>
  learn: { draw: Say; which: Say; why: Record<Kind, Say>; add: string; sub: string }
}
interface D { kind: Kind; a: number; b: number; q: Line; who: [string, string]; ti: number }

const adds = (k: Kind) => k === 'join' || k === 'more'
const result = (k: Kind, a: number, b: number) => (adds(k) ? a + b : a - b)
const isCompare = (k: Kind) => k === 'more' || k === 'fewer' || k === 'diff'

function numbers(kind: Kind, max: number): [number, number] {
  if (adds(kind)) { const a = rand(10, max - 15); return [a, rand(5, max - a)] }
  const a = rand(25, max)
  return [a, rand(6, a - 6)]
}

/** A story made from template `ti` with new names, a new thing and new numbers. */
function story(k: BarContent, ti: number, ab?: [number, number]): D {
  const s = k.stories[ti]
  const [a, b] = ab ?? numbers(s.kind, k.max)
  const name = pick(k.names)
  let name2 = pick(k.names)
  while (name2 === name) name2 = pick(k.names)
  const thing = pick(k.things)
  const t = fill(s.en, { name, name2, a, b, thing: thing.en }, 'en')
  const cue = k.cue[s.kind]
  return { kind: s.kind, a, b, ti, who: s.who ?? [name, name2], q: { en: t.text, hear: t.parts, fil: cue, hearFil: [[cue, 'fil']] } }
}

function make(skill: string, k: BarContent): Item {
  const kinds = k.stories.map((s, i) => [s, i] as const).filter(([s]) => k.kinds.includes(s.kind))
  const [, ti] = pick(kinds)
  const d = story(k, ti)
  const { a, b, kind } = d
  const answer = result(kind, a, b)
  // The usual mistakes: the other operation, then a slip in the regrouping.
  const wrong = [result(adds(kind) ? 'sep' : 'join', a, b), adds(kind) ? noCarry(a, b, 3) : smallFromBig(a, b, 3), answer + 10, answer - 10, ...near(answer)]
  return { skill, key: `${ti}-${a}-${b}`, answer, options: choices(answer, wrong, v => v > 0 && v <= 2 * k.max), data: d }
}

interface Seg { v: number; lab: string; cls: 'p1' | 'p2' | 'gone' | 'gap' }
interface Row { who?: string; segs: Seg[]; total?: string }

/** The bar model for a story. `show` fills in the answer instead of the question mark. */
function model(d: { kind: Kind; a: number; b: number; who: [string, string] }, show = false): { rows: Row[]; whole?: string } {
  const { kind, a, b, who } = d
  const q = show ? fmt(result(kind, a, b)) : '?'
  const A = fmt(a), B = fmt(b)
  switch (kind) {
    case 'join': return { whole: q, rows: [{ segs: [{ v: a, lab: A, cls: 'p1' }, { v: b, lab: B, cls: 'p2' }] }] }
    case 'sep': return { whole: A, rows: [{ segs: [{ v: a - b, lab: q, cls: 'p1' }, { v: b, lab: B, cls: 'gone' }] }] }
    case 'part': return { whole: A, rows: [{ segs: [{ v: b, lab: B, cls: 'p1' }, { v: a - b, lab: q, cls: 'p2' }] }] }
    case 'more': return { rows: [{ who: who[0], segs: [{ v: a, lab: A, cls: 'p1' }] }, { who: who[1], segs: [{ v: a, lab: '', cls: 'p1' }, { v: b, lab: B, cls: 'p2' }], total: q }] }
    case 'fewer': return { rows: [{ who: who[0], segs: [{ v: a, lab: A, cls: 'p1' }] }, { who: who[1], segs: [{ v: a - b, lab: q, cls: 'p2' }, { v: b, lab: B, cls: 'gap' }] }] }
    default: return { rows: [{ who: who[0], segs: [{ v: b, lab: '', cls: 'p1' }, { v: a - b, lab: q, cls: 'p2' }], total: A }, { who: who[1], segs: [{ v: b, lab: B, cls: 'p1' }] }] }
  }
}

/** Bars drawn to scale: one bar split into parts under its whole, or two bars to compare. */
export function BarModel({ rows, whole }: { rows: Row[]; whole?: string }) {
  const max = Math.max(...rows.map(r => r.segs.reduce((s, x) => s + x.v, 0)))
  return (
    <div class="m23-bm" role="img" aria-label={`Bar model${whole ? `, whole ${whole}` : ''}: ${rows.map(r => `${r.who ? r.who + ': ' : ''}${r.segs.map(s => s.lab || 'same').join(' and ')}${r.total ? `, in all ${r.total}` : ''}`).join('; ')}`}>
      {whole && <div class="m23-whole"><span>{whole}</span></div>}
      {rows.map((r, i) => (
        <div key={i} class="m23-bmrow">
          {r.who && <small class="who">{r.who}</small>}
          <div class="bars" style={{ width: (r.segs.reduce((s, x) => s + x.v, 0) / max) * 100 + '%' }}>
            {r.segs.map((s, j) => <div key={j} class={s.cls} style={{ flex: Math.max(s.v, max / 12) }}>{s.lab}</div>)}
          </div>
          {r.total && <small class="tot">{r.total}</small>}
        </div>
      ))}
    </div>
  )
}

export const barEngine: Engine = {
  items: (skill, k: BarContent, n) => fresh(n, () => make(skill.id, k)),
  Ask({ item, mode }) {
    const d = item.data as D
    return <Q line={d.q}>{mode === 'practice' && <BarModel {...model(d)} />}</Q>
  },
  hint(item) {
    const d = item.data as D
    if (d.kind === 'join') return 'The question mark is the whole: put the two parts together.'
    if (d.kind === 'sep' || d.kind === 'part') return `The whole is ${fmt(d.a)}. Take away the part you know.`
    if (d.kind === 'more') return `The second bar is the first bar and ${fmt(d.b)} more.`
    if (d.kind === 'fewer') return `The second bar is ${fmt(d.b)} shorter than the first.`
    return 'Find how much longer the first bar is: take the shorter bar away from the longer one.'
  },
  text: item => (item.data as D).q.en,
  sheet: { how: 'Draw a bar model, then solve. Iguhit ang bar model, saka sagutin.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  speakOption: v => sayChoice(v),
  Learn: BarLearn,
}

/** Part-whole first, then comparing (or the kind the child missed first): read, draw, choose add or subtract. */
function BarLearn({ content: k, focus, onDone }: { content: BarContent; focus?: Item; onDone: () => void }) {
  const { tr: copy } = useCopy()
  const [pages] = useState(() => {
    const f = focus?.data as D | undefined
    const tpl = (cmp: boolean) => pick(k.stories.map((s, i) => [s, i] as const).filter(([s]) => isCompare(s.kind) === cmp && k.kinds.includes(s.kind)))[1]
    const first = f ? story(k, f.ti, [f.a, f.b]) : story(k, tpl(false))
    return [first, story(k, tpl(!isCompare(first.kind)))]
  })
  const [page, setPage] = useState(0)
  const [drawn, setDrawn] = useState(false)
  const [tried, setTried] = useState<string[]>([])
  const d = pages[page]
  const op = adds(d.kind) ? 'add' : 'sub'
  const right = tried.includes(op)
  const last = page === pages.length - 1
  return (
    <div class="stage" key={page}>
      <Q line={d.q} />
      {!drawn
        ? <button type="button" class="btn sun" onClick={() => setDrawn(true)}>{copy(line(k.learn.draw).en, 'Iguhit ang modelong bar')}</button>
        : <>
          <BarModel {...model(d, right)} />
          <Q line={line(k.learn.which)} />
          <div class="m23-ops">
            {(['add', 'sub'] as const).map(o => (
              <button key={o} type="button" class={'btn alt' + (tried.includes(o) ? (o === op ? ' ok' : ' no') : '')} disabled={right} onClick={() => setTried([...tried, o])}>{k.learn[o]}</button>
            ))}
          </div>
          {tried.length > 0 && <Q line={line(k.learn.why[d.kind], { a: d.a, b: d.b })} />}
          {right && <div class="eq long">{fmt(d.a)} {op === 'add' ? '+' : '−'} {fmt(d.b)} = {fmt(result(d.kind, d.a, d.b))}</div>}
        </>}
      <NextBtn ok={right} last={last} onClick={() => { if (last) onDone(); else { setPage(page + 1); setDrawn(false); setTried([]) } }} />
    </div>
  )
}
