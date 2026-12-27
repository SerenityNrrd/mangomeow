import { usePair } from '../../Guide'
import { useCopy } from '../../../Language'
// Shared pieces for the Grade 4 to 6 math engines: number and fraction helpers, the question card,
// answer choices drawn as fractions, money or signed numbers, and one Learn shape for every unit:
// a short concrete start, then for each kind of question a worked example ("Watch") and one to try ("Your turn").
// Learners this age read well, so questions are on screen only (no recorded voice); a short Filipino cue sits under each one.
import type { ComponentChildren, JSX } from 'preact'
import { useState } from 'preact/hooks'
import { Choices, fresh, rand, shuffle, type Engine, type Item, type Mode } from '../../parts'
import { Frac } from '../../g23/math/kit'

export { rand, shuffle }
export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
export const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i)

// ---------- numbers ----------

/** Rounds away floating-point noise: 0.1 + 0.2 → 0.3. */
export const r4 = (x: number) => Math.round(x * 10000) / 10000
/** 12345.5 → "12,345.5"; −7 → "−7" (a real minus sign). */
export function fmt(n: number): string {
  const s = Math.abs(r4(n)).toLocaleString('en-US', { maximumFractionDigits: 4 })
  return (n < 0 ? '−' : '') + s
}
/** Pesos: ₱45, ₱12.50, ₱1,250. */
export const peso = (n: number) => '₱' + (Number.isInteger(r4(n)) ? fmt(n) : Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))
/** A number with exactly `p` decimal places: 3.5 → "3.50". */
export const fixed = (n: number, p: number) => n.toLocaleString('en-US', { minimumFractionDigits: p, maximumFractionDigits: p })

/** The right answer and up to two wrong ones (common mistakes first, then `near`), in random order. */
export function choices<T extends string | number>(answer: T, wrong: T[], ok: (v: T) => boolean = () => true, k = 3): T[] {
  const out: T[] = [answer]
  for (const w of wrong) if (out.length < k && !out.includes(w) && ok(w) && (typeof w !== 'number' || Number.isFinite(w))) out.push(w)
  return shuffle(out)
}
/** Numbers close to n, for when the common mistakes run out. */
export const near = (n: number, step = 1) => shuffle([n + step, n - step, n + 2 * step, n - 2 * step, n + 3 * step]).map(r4)

// ---------- fractions ----------

export type F = [number, number]
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
export const simp = ([n, d]: F): F => { const g = gcd(n, d) || 1; return d / g < 0 ? [-n / g, -d / g] : [n / g, d / g] }
export const fv = ([n, d]: F) => n / d
export const add = (a: F, b: F): F => simp([a[0] * b[1] + b[0] * a[1], a[1] * b[1]])
export const sub = (a: F, b: F): F => simp([a[0] * b[1] - b[0] * a[1], a[1] * b[1]])
export const mul = (a: F, b: F): F => simp([a[0] * b[0], a[1] * b[1]])
export const div = (a: F, b: F): F => simp([a[0] * b[1], a[1] * b[0]])
/** Simplest form, as a mixed number when it is more than 1: 7/4 → "1 3/4", 6/3 → "2", 2/8 → "1/4". */
export function fs(f: F): string {
  const [n, d] = simp(f)
  if (d === 1) return String(n)
  const w = Math.trunc(n / d), r = Math.abs(n % d)
  return w ? `${w} ${r}/${d}` : `${n}/${d}`
}
/** As written, not simplified: [6, 8] → "6/8". */
export const raw = ([n, d]: F) => `${n}/${d}`
/** A mixed number as an improper fraction: 2 and 3/4 → [11, 4]. */
export const mixed = (w: number, n: number, d: number): F => [w * d + n, d]
/** Fraction strings for the distractors: simplest form, positive, not equal to the answer, no repeats. */
export function fracWrong(answer: F, wrong: F[], max = Infinity): string[] {
  const a = fs(answer)
  const out = [...new Set(wrong.filter(w => w[1] > 0 && w[0] > 0 && fv(w) <= max).map(fs))].filter(s => s !== a)
  if (out.length >= 3) return out
  // Too few mistakes left after removing equal values: add near misses (one whole, one part more or less).
  const [n, d] = simp(answer)
  const near: F[] = [[n + d, d], [n - d, d], [n + 1, d], [n - 1, d], [2 * n + 1, 2 * d]]
  for (const w of near) {
    const t = fs(w)
    if (w[0] > 0 && fv(w) <= max && t !== a && !out.includes(t)) out.push(t)
  }
  return out
}

// ---------- showing maths in text ----------

const RICH = /(\d+ \d+\/\d+|\d+\/\d+)/
/** Text with fractions drawn top over bottom: "Add 2 1/4 and 3/8." Only digit/digit is a fraction, so km/h stays text. */
export function Rich({ t }: { t: string }) {
  return <>{t.split(RICH).map((p, i) => {
    if (i % 2 === 0) return p
    const m = p.match(/^(?:(\d+) )?(\d+)\/(\d+)$/)!
    return <span key={i} class="m46-fr">{m[1] && <span class="m46-w">{m[1]}</span>}<Frac n={m[2]} d={m[3]} /></span>
  })}</>
}

/** An answer choice: fractions top over bottom, money with ₱, numbers with commas and a real minus sign. */
export function Opt({ v, money, suf }: { v: string | number; money?: boolean; suf?: string }) {
  if (typeof v === 'number') return <>{money ? peso(v) : fmt(v)}{suf}</>
  return <span class="m46-opt"><Rich t={v} /></span>
}

// ---------- the question ----------

/** What every Grade 4 to 6 item carries. `v` holds the numbers, so Learn can rework a missed question. */
export interface D46 {
  kind: string
  q: string
  /** A short cue in Filipino under the question. */
  fil?: string
  /** The sum or equation, large. */
  big?: string
  /** A figure the engine draws: a scaffold in practice, or (with figTest) part of the question itself. */
  fig?: any
  figTest?: boolean
  hint: string
  /** Worked solution, one step per line. */
  steps: string[]
  /** Worksheet text, when it differs from q + big. */
  txt?: string
  money?: boolean
  /** Written after a number choice: "%". */
  suf?: string
  unit?: string
  v?: any
}

/** The question card: words, an optional Filipino cue, the big sum, then whatever the engine draws. */
export function Q46({ d, children }: { d: Pick<D46, 'q' | 'fil' | 'big'>; children?: ComponentChildren }) {
  const { lang, tr } = useCopy()
  const pair = usePair()
  return (
    <div class="m46-q">
      <p class="m46-ask"><Rich t={tr(d.q, d.fil || d.q)} /></p>
      {(pair === 'default' || pair === 'fil') && lang === 'en' && d.fil && <p class="m46-fil" lang="fil">{d.fil}</p>}
      {d.big && <div class="eq m46-big"><Rich t={d.big} /></div>}
      {children}
    </div>
  )
}

/** Draws an item's figure. `practice`: scaffolds on. `solved`: the worked-example version (Learn's "Watch" pages). */
export type Draw = (p: { fig: any; practice: boolean; solved?: boolean }) => JSX.Element | null

export const itemText = (d: D46) => d.txt ?? (d.big ? `${d.q} ${d.big}` : d.q)

export interface Spec {
  /** One question; `kind` forces the kind (Learn uses it). */
  make(skill: string, c: any, kind?: string): Item
  Draw?: Draw
  /** Kinds Learn teaches, in order (up to three are used). */
  teach(c: any): string[]
  /** The concrete start: a heading, a few short lines and an optional picture. */
  intro(c: any): { title: string; lines: string[]; fig?: any }
  how: string
}

/** Builds an engine from a question maker and a figure. Typed answers for numbers; fractions and words are tapped. */
export function engine46(s: Spec): Engine {
  const D = s.Draw
  return {
    items: (skill, c, n) => fresh(n, () => s.make(skill.id, c)),
    Ask({ item, mode }: { item: Item; mode: Mode }) {
      const d = item.data as D46
      const practice = mode === 'practice'
      return <Q46 d={d}>{D && d.fig && (practice || d.figTest) && <D fig={d.fig} practice={practice} />}</Q46>
    },
    hint: it => (it.data as D46).hint,
    text: it => itemText(it.data as D46),
    sheet: { how: s.how, blank: true },
    input: it => (typeof it.answer === 'number' ? { type: 'number', say: Number.isInteger(it.answer) && it.answer >= 0 && it.answer <= 10000 } : {}),
    option: (v, it) => <Opt v={v} money={(it.data as D46).money} suf={(it.data as D46).suf} />,
    speakOption: () => null,
    print(it) {
      const d = it.data as D46
      return D && d.fig && d.figTest ? <span class="m46-print"><span><Rich t={itemText(d)} /></span><D fig={d.fig} practice={false} /></span> : <Rich t={itemText(d)} />
    },
    Learn: p => <Learn46 spec={s} {...p} />,
  }
}

interface Page { key: string; kind: 'intro' | 'watch' | 'try'; title: string; lines?: string[]; fig?: any; item?: Item }

/** Intro, then a worked example and one to try for each kind taught. A missed question (`focus`) is worked first. */
function Learn46({ spec, skill, content, focus, onDone }: { spec: Spec; skill: { id: string }; content: any; focus?: Item; onDone: () => void }) {
  const { tr: copy } = useCopy()
  const [pages] = useState<Page[]>(() => {
    const out: Page[] = []
    const kinds = spec.teach(content).slice(0, 3)
    const pair = (watch: Item) => {
      const kind = (watch.data as D46).kind
      let t = spec.make(skill.id, content, kind)
      for (let i = 0; i < 20 && t.key === watch.key; i++) t = spec.make(skill.id, content, kind)
      out.push({ key: 'w' + out.length, kind: 'watch', title: 'Watch', item: watch }, { key: 't' + out.length, kind: 'try', title: 'Your turn', item: t })
    }
    if (focus) {
      pair(focus)
      const other = kinds.find(k => k !== (focus.data as D46).kind)
      if (other) pair(spec.make(skill.id, content, other))
    } else {
      const i = spec.intro(content)
      out.push({ key: 'intro', kind: 'intro', title: i.title, lines: i.lines, fig: i.fig })
      for (const k of kinds) pair(spec.make(skill.id, content, k))
    }
    return out
  })
  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState<(string | number)[]>([])
  const p = pages[at]
  const last = at === pages.length - 1
  const D = spec.Draw
  const it = p.item
  const d = it?.data as D46 | undefined
  const solved = p.kind !== 'try' || (!!it && picked.includes(it.answer))
  const next = () => { if (last) onDone(); else { setAt(at + 1); setPicked([]) } }
  return (
    <div class="stage m46-learn" key={p.key}>
      <p class="m46-step">{p.kind === 'intro' ? copy('Start here', 'Dito magsimula') : p.title} · {at + 1} {copy('of', 'sa')} {pages.length}</p>
      {p.kind === 'intro' && <>
        <h3 class="m46-h">{p.title}</h3>
        {D && p.fig && <D fig={p.fig} practice />}
        {p.lines!.map((l, i) => <p key={i} class="m46-line"><Rich t={l} /></p>)}
      </>}
      {it && d && <>
        <Q46 d={d}>{D && d.fig && <D fig={d.fig} practice solved={p.kind === 'watch' || solved} />}</Q46>
        {p.kind === 'watch' && <Steps d={d} answer={it.answer} />}
        {p.kind === 'try' && <>
          <Choices options={it.options} answer={it.answer} picked={picked} onPick={v => setPicked([...picked, v])} render={v => <Opt v={v} money={d.money} suf={d.suf} />} />
          {!solved && picked.length > 0 && <p class="say" aria-live="polite">{d.hint}</p>}
          {solved && <Steps d={d} answer={it.answer} />}
        </>}
      </>}
      <button class="btn next" disabled={!solved} onClick={next}>{last ? copy('Now practice', 'Magsanay na') : copy('Next', 'Susunod')}</button>
    </div>
  )
}

/** A worked solution, one line per step, ending with the answer. */
function Steps({ d, answer }: { d: D46; answer: string | number }) {
  const { tr: copy } = useCopy()
  return (
    <ol class="m46-steps" aria-label="Worked solution">
      {d.steps.map((s, i) => <li key={i}><Rich t={s} /></li>)}
      <li class="m46-ans">{copy('Answer:', 'Sagot')} <b><Opt v={answer} money={d.money} suf={d.suf} /></b>{d.unit && ' ' + d.unit}</li>
    </ol>
  )
}

/** Fills {slots} in a template. Numbers get commas and a real minus sign. */
export function T(tpl: string, v: Record<string, string | number>): string {
  return tpl.replace(/\{(\w+)\}/g, (m, k) => (k in v ? (typeof v[k] === 'number' ? fmt(v[k] as number) : String(v[k])) : m))
}

/** Two different names from the pack. */
export function names2(list: string[]): [string, string] {
  const a = pick(list)
  let b = pick(list)
  while (b === a && list.length > 1) b = pick(list)
  return [a, b]
}

export const BROWN = '#6b3f12'
export const FILLS = ['#ffc233', '#6dc08b', '#f08a6c', '#e8a64a', '#d98bb0']
