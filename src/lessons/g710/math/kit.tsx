import { ReadingLine } from '../../Guide'
import { filMath } from './fil'
import { useCopy } from '../../../Language'
// Shared pieces for the Grade 7 to 10 math engines: number formatting, maths written with <sup> and stacked
// fractions, answer choices built from common mistakes, and one engine shape that every skill uses.
// Each skill is a set of generators (one per kind of question). A generator makes one problem from rules and
// random numbers, with its worked solution, step by step. The same steps are shown in Learn and in the reteach.
// No audio: learners this age read the question, and nothing here speaks.
import type { JSX } from 'preact'
import { useState } from 'preact/hooks'
import type { Skill } from '../../../lib/skills'
import { Choices, fresh, rand, shuffle, type Engine, type Item } from '../../parts'
import { Figure, type Fig } from './fig'

export { rand, shuffle }
export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
/** A random whole number from lo to hi that is not 0. */
export const nz = (lo: number, hi: number) => { for (;;) { const v = rand(lo, hi); if (v !== 0) return v } }
/** -0 becomes 0, and decimals lose floating-point dust (0.1 + 0.2). */
export const clean = (v: number) => { const r = Math.round(v * 1e6) / 1e6; return r === 0 ? 0 : r }
export const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1 }
export const MINUS = '−'

/** A number written the school way: −5, not -5. */
export const n = (v: number) => { const c = clean(v); return c < 0 ? MINUS + String(-c) : String(c) }
/** A number in brackets when it is negative, for substituting: 3(−2). */
export const p = (v: number) => (v < 0 ? `(${n(v)})` : n(v))
/** Always in brackets: for a number written right after another factor, like 4(1)(3). */
export const bk = (v: number) => `(${n(v)})`
/** a/b in lowest terms: "−3/4", or a whole number. */
export function frac(a: number, b: number): string {
  if (b < 0) { a = -a; b = -b }
  const g = gcd(a, b)
  a /= g; b /= g
  if (b === 1) return n(a)
  return (a < 0 ? MINUS : '') + `${Math.abs(a)}/${b}`
}
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' }
/** x², x³: powers as superscript characters, so they also read right in plain text and on worksheets. */
export const pow = (base: string, e: number) => (e === 1 ? base : e === 0 ? '' : base + String(e).split('').map(ch => SUP[ch]).join(''))

/** Polynomial from coefficients, highest power first: [2, -3, 1] → "2x² − 3x + 1". Zero terms are left out. */
export function poly(cs: number[], v = 'x'): string {
  let out = ''
  cs.forEach((c, i) => {
    const e = cs.length - 1 - i
    if (c === 0) return
    const abs = Math.abs(c)
    const body = e === 0 ? String(abs) : (abs === 1 ? '' : String(abs)) + pow(v, e)
    if (!out) out = (c < 0 ? MINUS : '') + body
    else out += (c < 0 ? ' − ' : ' + ') + body
  })
  return out || '0'
}
/** Sum of terms like [[3, 'x'], [-2, 'y'], [5, '']] → "3x − 2y + 5". */
export function terms(ts: [number, string][]): string {
  let out = ''
  for (const [c, v] of ts) {
    if (c === 0) continue
    const abs = Math.abs(c)
    const body = v ? (abs === 1 ? '' : String(abs)) + v : String(abs)
    if (!out) out = (c < 0 ? MINUS : '') + body
    else out += (c < 0 ? ' − ' : ' + ') + body
  }
  return out || '0'
}
/** "x + 3" or "x − 3" (a binomial with x first). */
export const xb = (b: number, v = 'x', a = 1) => terms([[a, v], [b, '']])
/** "+ 5" or "− 5", to tack a term on. */
export const sg = (v: number) => (v < 0 ? `− ${-v}` : `+ ${v}`)

/** Up to `k` choices: the answer, then the common mistakes in order, then near numbers if there are not enough. */
export function choices(answer: string | number, wrong: (string | number)[], k = 4): (string | number)[] {
  const out: (string | number)[] = [answer]
  const shown = new Set([show(answer)])
  const add = (w: string | number) => {
    if (out.length >= k) return
    if (typeof answer === 'number' && (typeof w !== 'number' || !Number.isFinite(w))) return
    if (typeof w === 'number') {
      w = clean(w)
      // A whole-number answer gets whole-number choices; others at most two decimal places.
      if (typeof answer === 'number' && (Number.isInteger(answer) ? !Number.isInteger(w) : Math.abs(w * 100 - Math.round(w * 100)) > 1e-6)) return
    }
    const s = show(w)
    if (shown.has(s)) return
    shown.add(s); out.push(w)
  }
  for (const w of wrong) add(w)
  if (typeof answer === 'number') {
    const step = Number.isInteger(answer) ? 1 : 0.5
    // Fill with near numbers; no negatives for a count or a length unless a mistake already gave one.
    const neg = answer < 0 || wrong.some(w => typeof w === 'number' && w < 0)
    for (const d of shuffle([1, 2, 3, 4, 5])) { add(answer + d * step); if (neg || answer - d * step >= 0) add(answer - d * step) }
  } else if (out.length < k) for (const w of nearby(answer)) add(w)
  return shuffle(out)
}
/** Last resort for text answers with too few mistakes: the same text with one number nudged. */
function nearby(answer: string): string[] {
  const out: string[] = []
  const re = /−?\d+/g
  let m: RegExpExecArray | null
  while ((m = re.exec(answer))) {
    const v = Number(m[0].replace('−', '-')), at = m.index, before = answer.slice(Math.max(0, at - 2), at)
    const afterOp = before === '− ' || before === '+ '
    for (const w of [v + 1, v - 1, -v]) {
      if (w === v || (afterOp && w <= 0) || /[√/]$/.test(answer.slice(0, at)) && w <= 1) continue
      const t = answer.slice(0, at) + n(w) + answer.slice(at + m[0].length)
      if (!/x = (\S+) or x = \1$/.test(t)) out.push(t)
    }
  }
  return shuffle(out)
}
const show = (v: string | number) => (typeof v === 'number' ? n(v) : v)

/** One problem from a generator: the question, its answer and the worked solution. */
export interface Prob {
  fil?: { q: string; start: string; hint: string }
  /** Same key = same question (a round has no repeats). */
  key: string
  q: string
  /** The equation or expression, shown big under the question. */
  show?: string
  fig?: Fig
  /** Show the figure in tests too (geometry: the picture is part of the question). Otherwise practice and Learn only. */
  figAll?: boolean
  /** A small data table under the question: first row is the header. */
  table?: (string | number)[][]
  answer: string | number
  /** Wrong answers from common mistakes, most likely first. */
  wrong: (string | number)[]
  /** Answer can be typed as a number. */
  typed?: boolean
  /** The worked solution. "math | why" puts a reason beside a line. */
  steps: string[]
  hint: string
  /** A label such as "Entrance-test style". */
  tag?: string
  /** The choices are inequalities drawn on number lines. */
  lines?: boolean
}
export type Gen = (names: string[]) => Prob
interface D extends Prob { kind: string }

/** Content a pack gives each skill: which kinds of question (repeat a kind to weight it), names, and Learn pages. */
export interface Content {
  kinds?: string[]
  names?: string[]
  learn?: { head: string; body: string[]; ex?: string }[]
}
const NAMES = ['Ana', 'Biboy', 'Carlo', 'Mika', 'Lola Nena', 'Joy', 'Paolo', 'Rina']

function makeOne(skill: string, gens: Record<string, Gen>, c: Content, kind?: string): Item {
  const ks = (c?.kinds ?? []).filter(k => gens[k])
  const k = kind && gens[kind] ? kind : pick(ks.length ? ks : Object.keys(gens))
  const names = c?.names?.length ? c.names : NAMES
  const pr = gens[k](names)
  const data: D = { ...pr, kind: k }
  return { skill, key: `${k}:${pr.key}`, answer: pr.answer, options: choices(pr.answer, pr.wrong), data }
}

/** Maths in a string, drawn: superscripts become <sup>, and 3/4 (or √2/2) is drawn top over bottom. */
export function Mx({ s }: { s: string }) {
  const { tr } = useCopy()
  s = tr(s, filMath(s))
  const out: (string | JSX.Element)[] = []
  const re = /(\d+√\d+|√\d+|\d+)\/(\d+)|([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)|\^\(([^)]*)\)/g
  let last = 0, i = 0
  for (let m = re.exec(s); m; m = re.exec(s)) {
    const before = s[m.index - 1]
    if (m[1] && before && /[\d.]/.test(before)) continue
    out.push(s.slice(last, m.index))
    if (m[1]) out.push(<span key={i++} class="m710-frac" aria-label={tr(`${m[1]} over ${m[2]}`, `${m[1]} sa ${m[2]}`)}><b>{m[1]}</b><b>{m[2]}</b></span>)
    else if (m[3]) out.push(<sup key={i++}>{m[3].split('').map(ch => Object.keys(SUP).find(k => SUP[k] === ch)).join('').replace('-', MINUS)}</sup>)
    else out.push(<sup key={i++}>{m[4]}</sup>)
    last = m.index + m[0].length
  }
  out.push(s.slice(last))
  return <>{out}</>
}
/** The same maths as plain text, for worksheets and the missed-questions list. */
export const plain = (s: string) => s.replace(/\n/g, ';  ')

/** A worked solution. Lines appear one at a time when `upto` is given. */
export function Work({ steps, upto, start }: { steps: string[]; upto?: number; start?: string }) {
  const { tr } = useCopy()
  const shown = upto === undefined ? steps : steps.slice(0, upto)
  return (
    <ol class="m710-work">
      {shown.map((st, i) => {
        const [m, why] = st.split(' | ')
        return <li key={i}><span class="m"><Mx s={i === 0 && start ? tr(m, start) : m} /></span>{why && <small><Mx s={why} /></small>}</li>
      })}
    </ol>
  )
}

/** The question: words, an optional table and figure, and the equation big. */
function Question({ x, figure }: { x: D; figure: boolean }) {
  const { tr } = useCopy()
  return (
    <div class="m710-q">
      {x.tag && <small class="m710-tag">{x.tag}</small>}
      <p class="m710-ask"><Mx s={tr(x.q, x.fil?.q ?? x.q)} /></p>
      {x.table && <Table rows={x.table} />}
      {x.fig && figure && <Figure f={x.fig} />}
      {x.show && <div class="m710-eq"><Mx s={x.show} /></div>}
    </div>
  )
}

export function Table({ rows }: { rows: (string | number)[][] }) {
  return (
    <table class="m710-table">
      <thead><tr>{rows[0].map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.slice(1).map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}><Mx s={typeof v === 'number' ? n(v) : v} /></td>)}</tr>)}</tbody>
    </table>
  )
}

/** An answer choice: maths drawn, or a number line for inequality choices. */
function Opt({ v, x }: { v: string | number; x: D }) {
  if (x.lines && typeof v === 'string') return <span class="m710-optline"><Figure f={ineqFig(v)} small /><span class="m710-sr">{v}</span></span>
  return <span class="m710-opt"><Mx s={show(v)} /></span>
}

/** "x ≥ −2" drawn on a number line. */
export function ineqFig(s: string): Fig {
  const m = s.match(/^x\s*([<>≤≥])\s*(−?\d+)$/)
  if (!m) return { t: 'nl', min: -5, max: 5 }
  const at = Number(m[2].replace(MINUS, '-'))
  const lo = Math.min(-2, at - 4), hi = Math.max(2, at + 4)
  return { t: 'nl', min: lo, max: hi, ray: { x: at, dir: m[1] === '>' || m[1] === '≥' ? 1 : -1, open: m[1] === '<' || m[1] === '>' } }
}

/** Builds the engine for one skill from its generators. */
export function makeEngine(gens: Record<string, Gen>, how: string): Engine {
  /** The question with its table and expression, without the choices. */
  const stem = (item: Item, ui?: 'en' | 'fil') => {
    const x = item.data as D
    const tab = x.table ? ' ' + x.table.map(r => r.map(v => (typeof v === 'number' ? n(v) : v)).join(' ')).join('; ') + '.' : ''
    return plain(`${ui === 'fil' ? x.fil?.q ?? filMath(x.q) : x.q}${tab}${x.show ? ' ' + x.show : ''}`)
  }
  const E: Engine = {
    items: (skill: Skill, c: Content, k: number) => fresh(k, () => makeOne(skill.id, gens, c)),
    Ask({ item, mode }) {
      const x = item.data as D
      return <Question x={x} figure={mode === 'practice' || !!x.figAll} />
    },
    hint: (item, _, ui) => {
      const x = item.data as D
      return ui === 'fil' ? x.fil?.hint ?? filMath(x.hint) : x.hint
    },
    text(item) {
      const x = item.data as D
      const base = stem(item)
      if (x.typed || x.lines) return base
      return `${base}   Choose: ${item.options.map(o => show(o)).join('  |  ')}`
    },
    sheet: { how: how, blank: true },
    input: item => ((item.data as D).typed ? { type: 'number' } : {}),
    option: (v, item) => <Opt v={v} x={item.data as D} />,
    speakOption: () => null,
    print(item, ui) {
      const x = item.data as D
      return (
        <span class="m710-print">
          <span><Mx s={ui === 'fil' ? x.fil?.q ?? filMath(x.q) : x.q} /></span>
          {x.table && <Table rows={x.table} />}
          {x.show && <span><Mx s={x.show} /></span>}
          {x.fig && x.figAll && <Figure f={x.fig} small />}
          {/* On paper, choices go one per line with a letter to circle. */}
          {!x.typed && !x.lines && <span class="m710-printopts letters">{item.options.map((o, i) => <span key={i}>{'abcd'[i]}) {show(o)}</span>)}</span>}
          {x.lines && <span class="m710-printopts">{item.options.map((o, i) => <span key={i}>{'ABCD'[i]}. <Figure f={ineqFig(String(o))} small /></span>)}</span>}
        </span>
      )
    },
    Learn: p => <Learn {...p} gens={gens} />,
  }
  return E
}

/** Learn: a missed question worked again (reteach), then the pack's short explanations, each with a worked
 *  example shown one step at a time, then one to try with the steps shown after. */
function Learn({ content, focus, onDone, gens, skill }: { skill: Skill; content: Content; focus?: Item; onDone: () => void; gens: Record<string, Gen> }) {
  const { tr } = useCopy()
  const [pages] = useState(() => {
    const out: { head: string; body: string[]; ex?: D; again?: boolean }[] = []
    if (focus?.data?.steps) out.push({ head: 'The one you missed, step by step', body: ['Read each step. Say why it is allowed before you go on.'], ex: focus.data as D, again: true })
    for (const pg of content?.learn ?? []) {
      const ex = pg.ex && gens[pg.ex] ? (makeOne(skill.id, gens, content, pg.ex).data as D) : undefined
      out.push({ head: pg.head, body: pg.body, ex })
    }
    return out
  })
  const [try1] = useState(() => {
    // The practice question for the end of Learn: the same kind as the missed one, if there was one.
    const k = (focus?.data as D | undefined)?.kind
    return makeOne(skill.id, gens, content, k)
  })
  const [at, setAt] = useState(0)
  const [step, setStep] = useState(1)
  const [picked, setPicked] = useState<(string | number)[]>([])
  const go = (i: number) => { setAt(i); setStep(1) }
  if (at < pages.length) {
    const pg = pages[at]
    const steps = pg.ex?.steps ?? []
    const done = step >= steps.length
    return (
      <div class="stage m710-learn">
        <small class="m710-tag">{at + 1} {tr('of', 'sa')} {pages.length + 1}</small>
        <h3>{tr(pg.head, filMath(pg.head))}</h3>
        {pg.body.map((b, i) => <p key={i} class="m710-body"><ReadingLine source={b} format={s => <Mx s={s} />} /></p>)}
        {pg.ex && (
          <div class="m710-ex">
            <small class="m710-tag">{pg.again ? tr('Your question', 'Tanong mo') : tr('Example', 'Halimbawa')}</small>
            <Question x={pg.ex} figure />
            {!pg.again && pg.ex.lines && <p class="m710-body">{tr('Answer:', 'Sagot')} <b>{pg.ex.answer}</b></p>}
            <Work start={pg.ex.fil?.start} steps={steps} upto={step} />
            {!done && <button type="button" class="btn sun" onClick={() => setStep(step + 1)}>{tr('Show the next step', 'Ipakita ang susunod na hakbang')}</button>}
          </div>
        )}
        <Nav back={at > 0 ? () => go(at - 1) : undefined} next={() => go(at + 1)} ok={done} />
      </div>
    )
  }
  const x = try1.data as D
  const over = picked.includes(try1.answer) || picked.length >= 2
  return (
    <div class="stage m710-learn">
      <small class="m710-tag">{pages.length + 1} {tr('of', 'sa')} {pages.length + 1}</small>
      <h3>{tr('Try one', 'Subukan mo')}</h3>
      <Question x={x} figure />
      <Choices options={try1.options} answer={try1.answer} picked={picked} reveal={false} onPick={v => setPicked([...picked, v])}
        render={v => <Opt v={v} x={x} />} />
      <p class="say" aria-live="polite">{!picked.length ? '' : picked.includes(try1.answer) ? (picked[0] === try1.answer ? tr('Right.', 'Tama!') : tr('Yes, that one.', 'Oo, iyan!')) : over ? '' : tr(x.hint, x.fil?.hint ?? filMath(x.hint))}</p>
      {over && <><p class="m710-body">{picked.includes(try1.answer) ? tr('Here is the full working:', 'Narito ang buong solusyon.') : <>{tr('The answer is', 'Ang sagot ay')} <b><Mx s={show(try1.answer)} /></b>{tr('. Here is how:', '. Ganito ang paraan.')}</>}</p><Work start={x.fil?.start} steps={x.steps} /></>}
      <Nav back={pages.length ? () => go(pages.length - 1) : undefined} next={onDone} ok={over} last />
    </div>
  )
}

function Nav({ back, next, ok, last }: { back?: () => void; next: () => void; ok: boolean; last?: boolean }) {
  const { tr } = useCopy()
  return (
    <div class="btns next m710-nav">
      {back && <button type="button" class="btn alt" onClick={back}>{tr('Back', 'Bumalik')}</button>}
      <button type="button" class="btn" disabled={!ok} onClick={next}>{last ? tr('Start practice', 'Simulan ang pagsasanay') : tr('Next', 'Susunod')}</button>
    </div>
  )
}
