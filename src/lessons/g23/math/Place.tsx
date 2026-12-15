// Numbers to 1,000 (Grade 2) and to 10,000 (Grade 3): place value with base-ten blocks.
// Concrete: build a number from blocks, trading 10 of one kind for 1 of the next. Pictorial: the blocks and
// a place-value chart. Abstract: the digit's value, expanded form, comparing, 10 / 100 / 1,000 more or less.
import { useState } from 'preact/hooks'
import { fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { NextBtn } from '../../early/math/kit'
import { Blocks, choices, digits, MarkedNumber, near, pick, PlaceChart, Q, range, say } from './kit'
import { fmt, line, nums, sayChoice, type Line, type Part, type Say } from './talk'

type Kind = 'blocks' | 'value' | 'expanded' | 'compare' | 'more'
export interface PlaceContent {
  min: number
  max: number
  /** 3 for hundreds, 4 for thousands. */
  places: number
  kinds: Kind[]
  /** "10 more", "100 less": the steps used. */
  steps: number[]
  ask: { blocks: Say; value: Say; expanded: Say; greater: Say; less: Say; more: Say; fewer: Say }
  /** Said between the parts of an expanded number: "400 plus 70 plus 2". */
  plus: string
  learn: { build: Say; trade: Say; built: Say; chart: Say }
}
interface D { kind: Kind; n: number; q: Line; place?: number; list?: number[]; parts?: number[]; k?: number; up?: boolean; most?: boolean }

const PLACE = ['ones', 'tens', 'hundreds', 'thousands']
const ONE = ['one', 'ten', 'hundred', 'thousand']
const build = (d: number[]) => d.reduce((s, x, p) => s + x * 10 ** p, 0)
const valid = (lo: number, hi: number) => (v: number) => Number.isInteger(v) && v >= lo && v <= hi

/** A number in range, sometimes with a zero inside (305, 4,072): the numbers children misread most. */
function number(k: PlaceContent): number {
  const n = rand(k.min, k.max)
  if (Math.random() < 0.25) {
    const d = digits(n, k.places)
    d[rand(0, k.places - 2)] = 0
    const z = build(d)
    if (z >= k.min) return z
  }
  return n
}

/** Numbers a child gets when reading blocks or digits in the wrong order, or dropping a zero. */
function misreads(n: number, places: number): number[] {
  const d = digits(n, places)
  const out: number[] = []
  const swap = (i: number, j: number) => { const e = [...d]; [e[i], e[j]] = [e[j], e[i]]; return build(e) }
  out.push(swap(0, 1), swap(1, 2))
  if (places === 4) out.push(swap(2, 3))
  const noZero = Number(String(n).replace(/0(?=\d)/g, ''))
  if (noZero !== n) out.unshift(noZero)
  for (let p = 0; p < places; p++) out.push(n + 10 ** p, n - 10 ** p)
  return shuffle(out.slice(0, 2)).concat(shuffle(out.slice(2)))
}

function make(skill: string, k: PlaceContent): Item {
  const kind = pick(k.kinds)
  const cap = 10 ** k.places
  const ok = valid(0, cap)
  if (kind === 'blocks') {
    const n = number(k)
    return { skill, key: `b${n}`, answer: n, options: choices(n, [...misreads(n, k.places), ...near(n, 10)], ok), data: { kind, n, q: line(k.ask.blocks) } satisfies D }
  }
  if (kind === 'value') {
    for (;;) {
      const n = number(k)
      const d = digits(n, k.places)
      const place = rand(0, k.places - 1)
      const v = d[place]
      if (!v || d.filter(x => x === v).length > 1) continue
      const answer = v * 10 ** place
      const wrong = shuffle(range(k.places).filter(p => p !== place).map(p => v * 10 ** p))
      return { skill, key: `v${n}-${place}`, answer, options: choices(answer, [...wrong, v * 10 ** (place + 1)], ok), data: { kind, n, place, q: line(k.ask.value, { d: v, n }) } satisfies D }
    }
  }
  if (kind === 'expanded') {
    const n = number(k)
    const d = digits(n, k.places)
    let parts = range(k.places).reverse().filter(p => d[p]).map(p => d[p] * 10 ** p)
    const mixed = Math.random() < 0.35 && parts.length > 2
    if (mixed) parts = shuffle(parts)
    const said: Part[] = parts.flatMap((p, i) => [...(i ? [[k.plus, 'en'] as Part] : []), ...nums(p)])
    const sum = { text: parts.map(fmt).join(' + '), parts: said }
    // Writing the digits in the order shown is the usual slip when the parts are mixed up.
    const inOrder = Number(parts.map(p => String(p).replace(/0+$/, '')).join(''))
    return { skill, key: `e${parts.join('+')}`, answer: n, options: choices(n, [inOrder, ...misreads(n, k.places)], ok), data: { kind, n, parts, q: line(k.ask.expanded, { sum }) } satisfies D }
  }
  if (kind === 'compare') {
    const n = number(k)
    const most = Math.random() < 0.6
    // Same digits in another order, or one place different: the child has to look at the biggest place first.
    const others = shuffle(misreads(n, k.places).filter(v => v >= k.min && v <= k.max && v !== n))
    const list = [n, ...others.filter((v, i) => others.indexOf(v) === i).slice(0, 2)]
    if (list.length < 3) return make(skill, k)
    const answer = most ? Math.max(...list) : Math.min(...list)
    return { skill, key: `c${[...list].sort().join(',')}${most}`, answer, options: shuffle(list), data: { kind, n, list, most, q: line(most ? k.ask.greater : k.ask.less) } satisfies D }
  }
  const step = pick(k.steps)
  const up = Math.random() < 0.55
  const n = number(k)
  const answer = up ? n + step : n - step
  if (!ok(answer) || answer < 1) return make(skill, k)
  const wrong = [up ? n - step : n + step, ...k.steps.filter(s => s !== step).map(s => (up ? n + s : n - s)), up ? n + 1 : n - 1]
  return { skill, key: `m${n}${up ? '+' : '-'}${step}`, answer, options: choices(answer, wrong, ok), data: { kind, n, k: step, up, q: line(up ? k.ask.more : k.ask.fewer, { k: step, n }) } satisfies D }
}

export const placeEngine: Engine = {
  items: (skill, k: PlaceContent, n) => fresh(n, () => make(skill.id, k)),
  Ask({ item, mode }) {
    const q = item.data as D
    const places = q.n >= 1000 || (q.list ?? []).some(v => v >= 1000) ? 4 : 3
    if (q.kind === 'blocks') return <Q line={q.q}><Blocks counts={digits(q.n, places)} /></Q>
    if (q.kind === 'value') return <Q line={q.q}><MarkedNumber n={q.n} place={q.place!} />{mode === 'practice' && <PlaceChart n={q.n} places={places} mark={q.place} />}</Q>
    if (q.kind === 'expanded') return <Q line={q.q} big={`${q.parts!.map(fmt).join(' + ')} = ?`}>{mode === 'practice' && <Blocks counts={digits(q.n, places)} />}</Q>
    if (q.kind === 'compare') return <Q line={q.q}>{mode === 'practice' && <div class="m23-charts">{q.list!.map(v => <PlaceChart key={v} n={v} places={places} />)}</div>}</Q>
    return <Q line={q.q} big={`${fmt(q.n)} ${q.up ? '+' : '−'} ${fmt(q.k!)} = ?`}>{mode === 'practice' && <PlaceChart n={q.n} places={places} mark={String(q.k).length - 1} />}</Q>
  },
  hint(item) {
    const q = item.data as D
    switch (q.kind) {
      case 'blocks': return 'Count the biggest blocks first, then the next size down. A place with no blocks gets a 0.'
      case 'value': { const d = digits(q.n)[q.place!]; return `The ${d} is in the ${PLACE[q.place!]} place. It stands for ${d} ${PLACE[q.place!]}.` }
      case 'expanded': return 'Put each part in its own place: thousands, hundreds, tens, then ones. Write 0 where a place is empty.'
      case 'compare': return 'Look at the biggest place first. If it is the same, look at the next place.'
      default: return `Only the ${PLACE[String(q.k).length - 1]} digit changes, unless it goes past 9.`
    }
  },
  text(item) {
    const q = item.data as D
    switch (q.kind) {
      case 'blocks': { const d = digits(q.n); return range(q.n >= 1000 ? 4 : 3).reverse().map(p => `${d[p]} ${PLACE[p]}`).join(', ') + ' =' }
      case 'value': return `Value of the ${digits(q.n)[q.place!]} in ${fmt(q.n)}:`
      case 'expanded': return `${q.parts!.map(fmt).join(' + ')} =`
      case 'compare': return `${q.most ? 'Greatest' : 'Least'}: ${q.list!.map(fmt).join(', ')}`
      default: return `${fmt(q.k!)} ${q.up ? 'more' : 'less'} than ${fmt(q.n)}:`
    }
  },
  sheet: { how: 'Write the number. Isulat ang bilang.', blank: true },
  input: () => ({ say: true, type: 'number' }),
  option: v => <>{fmt(v as number)}</>,
  speakOption: v => sayChoice(v),
  Learn: PlaceLearn,
}

/** Build the number with blocks (trading 10 for 1 of the next size), then see it in the chart and in expanded form. */
function PlaceLearn({ content: k, focus, onDone }: { content: PlaceContent; focus?: Item; onDone: () => void }) {
  const [n] = useState(() => (focus ? (focus.data as D).n : number(k)))
  const [counts, setCounts] = useState<number[]>(() => range(k.places).map(() => 0))
  const [step, setStep] = useState(0)
  const want = digits(n, k.places)
  const total = build(counts)
  const done = counts.every((c, p) => c === want[p])
  const set = (c: number[]) => { setCounts(c); say(nums(build(c))) }

  if (step === 0) {
    const full = counts.findIndex((c, p) => c >= 10 && p < k.places - 1)
    return (
      <div class="stage">
        <Q line={line(k.learn.build, { n })} />
        <div class="eq">{fmt(n)}</div>
        <Blocks counts={counts} />
        <div class="m23-adds">
          {range(k.places).reverse().map(p => (
            <div key={p} class="m23-add">
              <small>{PLACE[p]}: <b>{counts[p]}</b></small>
              <button type="button" class="pill" aria-label={`Take away one of the ${PLACE[p]}`} disabled={!counts[p]} onClick={() => set(counts.map((c, i) => (i === p ? c - 1 : c)))}>−</button>
              <button type="button" class="pill" aria-label={`Add one of the ${PLACE[p]}`} disabled={counts[p] >= (p === k.places - 1 ? 9 : 10)} onClick={() => set(counts.map((c, i) => (i === p ? c + 1 : c)))}>+</button>
            </div>
          ))}
        </div>
        {full >= 0 && (
          <>
            <Q line={line(k.learn.trade)} />
            <button type="button" class="btn sun" onClick={() => set(counts.map((c, i) => (i === full ? c - 10 : i === full + 1 ? c + 1 : c)))}>
              Trade 10 {PLACE[full]} for 1 {ONE[full + 1]}
            </button>
          </>
        )}
        <p class="say" aria-live="polite">{done ? line(k.learn.built, { n }).en : `${fmt(total)}`}</p>
        <NextBtn ok={done} onClick={() => setStep(1)} />
      </div>
    )
  }
  const parts = range(k.places).reverse().filter(p => want[p]).map(p => want[p] * 10 ** p)
  return (
    <div class="stage">
      <Q line={line(k.learn.chart, { n })} />
      <PlaceChart n={n} places={k.places} />
      <div class="eq long">{parts.map(fmt).join(' + ')} = {fmt(n)}</div>
      <NextBtn ok last onClick={onDone} />
    </div>
  )
}

