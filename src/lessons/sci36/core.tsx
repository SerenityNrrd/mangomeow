import { filScience } from './fil'
import { useCopy } from '../../Language'
// Grade 3 to 6 science: the question maker shared by every s36 engine.
// A skill's pack content holds sections of different kinds, and a round mixes them:
//   sort     things to put in the right group (solid, liquid or gas; push or pull; producer, consumer or decomposer)
//   label    a drawing made in code (figs.tsx) whose parts, stages or steps are named, found and explained
//   why      "what would happen if..." and "why..." questions, each with three or more explained choices
//   read     a short original text with questions (weather, volcanoes, earthquakes)
//   circuit  circuits drawn from rules (switch, gaps, conductors), asking whether the bulb lights and why
// The engines (index.ts) differ in their Learn step. Grades 3 and 4 have "Hear it" on questions (clips listed in `say`).
import type { JSX } from 'preact'
import { speakAll } from '../../lib/speak'
import type { Lang } from '../../lib/voice'
import { fresh, rand, shuffle, type Item } from '../parts'
import { Figure, type Fig } from './figs'

export interface Group { k: string; en: string; fil?: string; tip: string; which?: string; not?: string }
/** A thing to sort. `x`: other groups it could also fit, never offered as wrong choices. `ask`: its own question (pictures). */
export interface Thing { t: string; g: string; fig?: Fig; x?: string[]; why?: string; ask?: string }
export interface SortSec { title: string; ask: string; groups: Group[]; things: Thing[] }
/** `does` is the part's job as an -ing phrase ("taking in water from the soil"), so every choice reads the same way. `hint` nudges without naming it. */
export interface Part { k: string; en: string; does?: string; jobQ?: string; whatQ?: string; nth?: string; hint?: string }
export interface LabelSec {
  title: string
  /** parts: a drawing with parts to point at. cycle and chain: stages in order (a ring, or top to bottom). */
  kind: 'parts' | 'cycle' | 'chain'
  fig: Fig
  parts: Part[]
  nameQ?: string
  missQ?: string
  /** "What comes right after the {x}?" */
  nextQ?: string
  /** "Which planet is {nth} from the Sun?", and a hint for it */
  orderQ?: string
  orderHint?: string
  /** Draw the parts in a new order each time (boxes of particles), so the answer is not where it was last time. */
  mix?: boolean
  /** Part names need no "the" before them (planets, evaporation). */
  bare?: boolean
}
export interface Why { id: string; q: string; a: string; o: string[]; why: string; fig?: Fig }
export interface RQ { q: string; a: string; o: string[]; at?: number[] }
export interface Passage { id: string; title: string; lines: string[]; qs: RQ[] }
export interface CircuitSec { conductors: string[]; insulators: string[] }
export interface Example { t: string; text: string }
export interface Learn { fig?: Fig; lines: string[]; fil?: string; ph: Example[] }
export interface SciContent {
  /** Grades 3 and 4: questions can be heard. */
  hear?: boolean
  learn: Learn
  sort?: SortSec[]
  label?: LabelSec[]
  why?: Why[]
  read?: Passage[]
  circuit?: CircuitSec
  /** How often each kind comes up in a round (default 1 each). */
  mix?: Partial<Record<'sort' | 'label' | 'why' | 'read' | 'circuit', number>>
}

/** What an s36 item carries. */
export interface D {
  q: string
  /** A thing to sort, shown big above the question. */
  card?: string
  fig?: Fig
  /** A passage to read first. */
  title?: string
  lines?: string[]
  at?: number[]
  first?: boolean
  why: string
  hear: string[]
  /** The choices are short names that have clips (Grades 3 and 4). */
  so?: boolean
  /** Filipino words for group names, shown under a choice. */
  fil?: Record<string, string>
  /** Text for worksheets and the missed list, when the question alone is not enough. */
  ctx?: string
  long?: boolean
}

const pickOne = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
/** The answer and up to two wrong choices (first ones preferred when `keep`), no repeats, in random order. */
export function opts(answer: string, wrong: string[], k = 3, keep = false): string[] {
  const w = [...new Set(wrong.filter(x => x !== answer))]
  return shuffle([answer, ...(keep ? w : shuffle(w)).slice(0, k - 1)])
}
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth']
export const fill = (t: string, slots: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => slots[k] ?? '')

const mk = (skill: string, key: string, options: string[], answer: string, d: D): Item => ({ skill, key, options, answer, data: d })

// ---------- sort ----------
function sortItem(skill: string, c: SciContent, si: number): Item | null {
  const s = c.sort![si]
  const hear = !!c.hear
  const fil = Object.fromEntries(s.groups.filter(g => g.fil).map(g => [g.en, g.fil!]))
  const tips = s.groups.map(g => `${g.en}: ${g.tip}`).join(' ')
  const group = (k: string) => s.groups.find(g => g.k === k)!
  // With only two groups, "where" has two choices: ask it less, and ask "which one" (three choices) more.
  const form = pickOne(s.groups.length > 2 ? ['where', 'where', 'which', 'which', 'not'] : ['where', 'which', 'which', 'not'])
  if (form === 'where') {
    const t = pickOne(s.things)
    const g = group(t.g)
    const wrong = s.groups.filter(x => x.k !== t.g && !t.x?.includes(x.k)).map(x => x.en)
    const q = t.ask ?? s.ask
    return mk(skill, `s${si}:w:${t.t}`, opts(g.en, wrong), g.en, {
      q, card: t.fig ? undefined : t.t, fig: t.fig, why: t.why ?? tips, hear: t.fig ? [q] : [t.t, q], so: hear, fil, ctx: t.fig ? '(picture)' : t.t,
    })
  }
  const g = pickOne(s.groups.filter(x => (form === 'which' ? x.which : x.not)))
  if (!g) return null
  const inG = s.things.filter(t => t.g === g.k && !t.fig)
  const outG = s.things.filter(t => t.g !== g.k && !t.x?.includes(g.k) && !t.fig)
  if (form === 'which') {
    if (!inG.length || outG.length < 2) return null
    const a = pickOne(inG)
    const o = opts(a.t, outG.map(t => t.t))
    return mk(skill, `s${si}:y:${g.k}:${a.t}`, o, a.t, { q: g.which!, why: a.why ?? `${g.en}: ${g.tip}`, hear: [g.which!], so: hear })
  }
  if (inG.length < 2 || !outG.length) return null
  const a = pickOne(outG)
  const two = shuffle(inG).slice(0, 2).map(t => t.t)
  const o = shuffle([a.t, ...two])
  return mk(skill, `s${si}:n:${g.k}:${a.t}`, o, a.t, { q: g.not!, why: a.why ?? `${g.en}: ${g.tip}`, hear: [g.not!], so: hear })
}

// ---------- label ----------
function labelItem(skill: string, c: SciContent, li: number): Item | null {
  const L = c.label![li]
  const hear = !!c.hear
  const names = L.parts.map(p => p.en)
  const baseFig = (): Fig => (L.mix ? { ...L.fig, order: shuffle(L.parts.map(p => p.k)) } : { ...L.fig })
  const forms: string[] = []
  if (L.kind === 'parts' && L.nameQ) forms.push('name', 'name')
  if (L.kind !== 'parts' && L.missQ) forms.push('miss', 'miss')
  if (L.nextQ) forms.push('next')
  if (L.orderQ && L.parts.some(p => p.nth)) forms.push('order')
  if (L.parts.some(p => p.jobQ)) forms.push('job', 'job')
  if (L.parts.filter(p => p.whatQ && p.does).length && L.parts.filter(p => p.does).length >= 3) forms.push('what')
  const form = pickOne(forms)
  if (!form) return null
  const stages = L.parts.map(p => p.en)
  if (form === 'name') {
    const p = pickOne(L.parts)
    return mk(skill, `l${li}:name:${p.k}`, opts(p.en, names), p.en, { q: L.nameQ!, fig: { ...baseFig(), mark: p.k }, why: p.hint ?? (p.does ? `Its job: ${p.does}.` : `Look at where the arrow points.`), hear: [L.nameQ!], so: hear, ctx: `(${L.title} drawing)` })
  }
  if (form === 'miss') {
    const i = rand(0, L.parts.length - 1)
    const p = L.parts[i]
    const before = L.parts[(i - 1 + L.parts.length) % L.parts.length]
    const isFirst = i === 0 && L.kind === 'chain'
    return mk(skill, `l${li}:miss:${p.k}`, opts(p.en, names), p.en, {
      q: L.missQ!, fig: { ...L.fig, stages, hole: i }, hear: [L.missQ!], so: hear,
      why: (isFirst ? `It comes before ${L.bare ? '' : 'the '}${L.parts[1].en}.` : `It comes after ${L.bare ? '' : 'the '}${before.en}.`) + (p.does ? ` Clue: ${p.does}.` : ''),
      ctx: `${L.title}: ${stages.map((s, j) => (j === i ? '?' : s)).join(L.kind === 'cycle' ? ' → ' : ' → ')}`,
    })
  }
  if (form === 'next') {
    const last = L.kind === 'chain' ? L.parts.length - 2 : L.parts.length - 1
    const i = rand(0, last)
    const p = L.parts[i], nx = L.parts[(i + 1) % L.parts.length]
    const q = fill(L.nextQ!, { x: p.en })
    return mk(skill, `l${li}:next:${p.k}`, opts(nx.en, names.filter(n => n !== p.en)), nx.en, { q, why: nx.does ? `Clue: in the next stage, ${nx.does}.` : `${L.title}: think about the order.`, hear: [q], so: hear })
  }
  if (form === 'order') {
    const p = pickOne(L.parts.filter(x => x.nth))
    const q = fill(L.orderQ!, { nth: p.nth! })
    const i = L.parts.indexOf(p)
    // Neighbours are the likeliest slips (counting from the wrong end, or one off).
    const near = [L.parts[i - 1], L.parts[i + 1], L.parts[i - 2], L.parts[i + 2]].filter(x => x && x.nth).map(x => x!.en)
    return mk(skill, `l${li}:ord:${p.k}`, opts(p.en, [...near, ...names.filter(n => L.parts.find(x => x.en === n)?.nth)], 3, true), p.en, { q, fig: { ...L.fig }, why: L.orderHint ?? 'Count in order from the first one.', hear: [q], so: hear })
  }
  if (form === 'job') {
    const p = pickOne(L.parts.filter(x => x.jobQ))
    return mk(skill, `l${li}:job:${p.k}`, opts(p.en, names), p.en, { q: p.jobQ!, fig: L.kind === 'parts' ? baseFig() : undefined, why: p.hint ?? (L.kind === 'parts' ? 'Look at the drawing. Think about where each part is and what it is next to.' : `${L.title}: ${stages.join(' → ')}.`), hear: [p.jobQ!], so: hear })
  }
  const p = pickOne(L.parts.filter(x => x.whatQ && x.does))
  const does = (x: Part) => x.does!.charAt(0).toUpperCase() + x.does!.slice(1) + '.'
  const parts = L.kind === 'parts'
  return mk(skill, `l${li}:what:${p.k}`, opts(does(p), L.parts.filter(x => x.does && x !== p).map(does)), does(p), {
    q: p.whatQ!, fig: parts ? { ...baseFig(), mark: p.k } : undefined, hear: [p.whatQ!], long: true,
    why: parts ? (p.hint ? `${p.hint} Think about what it does there.` : 'Look at the marked part. Think about what would go wrong without it.') : `${L.title}: ${stages.join(' → ')}.`,
  })
}

// ---------- why ----------
function whyItem(skill: string, c: SciContent, w: Why): Item {
  return mk(skill, `w:${w.id}`, opts(w.a, w.o), w.a, { q: w.q, fig: w.fig, why: w.why, hear: [w.q], long: true })
}

// ---------- read ----------
function readItem(skill: string, c: SciContent, p: Passage, qi: number): Item {
  const q = p.qs[qi]
  return mk(skill, `r:${p.id}:${qi}`, opts(q.a, q.o), q.a, {
    q: q.q, title: p.title, lines: p.lines, at: q.at ?? [], long: true, hear: c.hear ? [...p.lines, q.q] : [],
    why: q.at?.length ? `Read this again: ${q.at.map(i => `“${p.lines[i]}”`).join(' ')}` : 'Think about the whole text, not just one sentence.',
  })
}

// ---------- circuits ----------
const C_Q = 'Will the bulb light up?'
export function circuitItem(skill: string, c: SciContent, want?: string): Item {
  const cs = c.circuit!
  const kind = want ?? pickOne(['on', 'on', 'open', 'cond', 'cond', 'ins', 'ins', 'cut', 'nobat'])
  const cond = pickOne(cs.conductors), ins = pickOne(cs.insulators)
  const fig: Fig = { k: 'circuit', open: kind === 'open', gap: kind === 'cond' ? cond : kind === 'ins' ? ins : undefined, cut: kind === 'cut', nobat: kind === 'nobat' }
  const R = {
    yes: 'Yes. The path for electricity is complete.',
    open: 'No. The switch is open, so the path is broken.',
    cut: 'No. The wire is cut, so the path is broken.',
    nobat: 'No. There is no battery to give electricity.',
    ins: `No. The ${fig.gap ?? ins} does not let electricity through.`,
    insOther: `No. The ${ins} does not let electricity through.`,
  }
  let a: string, wrong: string[], why: string
  if (kind === 'on') { a = R.yes; wrong = [R.open, R.cut]; why = 'Follow the wire from the battery, through the bulb and the closed switch, and back. There is no gap.' }
  else if (kind === 'cond') { a = R.yes; wrong = [R.ins, R.open]; why = `A ${cond} is made of metal. Metals are conductors: electricity flows through them, so the path is complete.` }
  else if (kind === 'ins') { a = R.ins; wrong = [R.yes, R.open]; why = `A ${ins} is an insulator. Electricity cannot flow through it, so the path is broken.` }
  else if (kind === 'open') { a = R.open; wrong = [R.yes, R.cut]; why = 'Look at the switch. When the switch is open, there is a gap, so electricity cannot flow around.' }
  else if (kind === 'cut') { a = R.cut; wrong = [R.yes, R.open]; why = 'Follow the wire all the way around. A cut wire leaves a gap, so electricity cannot flow.' }
  else { a = R.nobat; wrong = [R.yes, R.open]; why = 'A circuit needs a source of electricity, such as a battery. This one has none.' }
  const key = `c:${kind}:${fig.gap ?? ''}`
  return mk(skill, key, shuffle([a, ...wrong]), a, { q: C_Q, fig, why, hear: [C_Q], long: true, ctx: `(circuit: switch ${fig.open ? 'open' : 'closed'}${fig.gap ? `, ${fig.gap} across the gap` : fig.cut ? ', bottom wire cut' : ''}${fig.nobat ? ', no battery' : ''})` })
}

/** One question of any kind the content has, chosen by the mix weights. */
export function makeOne(skill: string, c: SciContent, only?: string): Item {
  const kinds: [string, number][] = []
  const w = (k: string, d = 1) => (c.mix as any)?.[k] ?? d
  if (c.sort?.length) kinds.push(['sort', w('sort')])
  if (c.label?.length) kinds.push(['label', w('label')])
  if (c.why?.length) kinds.push(['why', w('why')])
  if (c.read?.length) kinds.push(['read', w('read')])
  if (c.circuit) kinds.push(['circuit', w('circuit')])
  for (let tries = 0; tries < 30; tries++) {
    let k = only ?? ''
    if (!k) { let r = Math.random() * kinds.reduce((s, x) => s + x[1], 0); for (const [kk, ww] of kinds) { if ((r -= ww) < 0) { k = kk; break } } k ||= kinds[kinds.length - 1][0] }
    let it: Item | null = null
    if (k === 'sort') it = sortItem(skill, c, rand(0, c.sort!.length - 1))
    else if (k === 'label') it = labelItem(skill, c, rand(0, c.label!.length - 1))
    else if (k === 'why') it = whyItem(skill, c, pickOne(c.why!))
    else if (k === 'read') { const p = pickOne(c.read!); it = readItem(skill, c, p, rand(0, p.qs.length - 1)) }
    else if (k === 'circuit') it = circuitItem(skill, c)
    if (it) { if (!c.hear) { it.data.hear = []; it.data.so = false } return it }
  }
  return whyItem(skill, c, c.why![0])
}

/** `n` questions with no repeats; questions on the same text sit together, and the text prints once. */
export function makeItems(skill: string, c: SciContent, n: number): Item[] {
  const out = fresh(n, () => makeOne(skill, c))
  const order: string[] = []
  for (const it of out) { const t = it.data.title ?? '\u0000' + it.key; if (!order.includes(t)) order.push(t) }
  const sorted = order.flatMap(t => out.filter(it => (it.data.title ?? '\u0000' + it.key) === t))
  sorted.forEach((it, i) => { if (it.data.lines) it.data.first = i === 0 || sorted[i - 1].data.title !== it.data.title })
  return sorted
}

/** Every phrase the lessons in this content can say (Grades 3 and 4), for the pack's `say` list. */
export function sciPhrases(c: SciContent): Record<Lang, string[]> {
  if (!c.hear) return { en: [], fil: [] }
  const s = new Set<string>(c.learn.lines)
  for (const sec of c.sort ?? []) {
    s.add(sec.ask)
    for (const g of sec.groups) { s.add(g.en); if (g.which) s.add(g.which); if (g.not) s.add(g.not) }
    for (const t of sec.things) { if (!t.fig) s.add(t.t); if (t.ask) s.add(t.ask) }
  }
  for (const L of c.label ?? []) {
    for (const q of [L.nameQ, L.missQ]) if (q) s.add(q)
    L.parts.forEach(p => {
      s.add(p.en)
      if (p.jobQ) s.add(p.jobQ); if (p.whatQ) s.add(p.whatQ)
      if (L.nextQ) s.add(fill(L.nextQ, { x: p.en }))
      if (L.orderQ && p.nth) s.add(fill(L.orderQ, { nth: p.nth }))
    })
  }
  for (const w of c.why ?? []) s.add(w.q)
  for (const p of c.read ?? []) { p.lines.forEach(l => s.add(l)); p.qs.forEach(q => s.add(q.q)) }
  if (c.circuit) s.add(C_Q)
  return { en: [...s], fil: [] }
}

// ---------- drawing a question ----------
const Speaker = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" /></svg>
)
export function HearIt({ say, label = 'Hear it' }: { say: string[]; label?: string }) {
  const { tr } = useCopy()
  if (!say.length) return null
  return <button class="pill s36-hear" type="button" onClick={() => speakAll(say.map(t => [t, 'en'] as [string, Lang]))}><Speaker /> {tr(label, 'Pakinggan sa Ingles')}</button>
}

export function Text({ d }: { d: D }) {
  return (
    <div class="s36-text">
      <h4>{d.title}</h4>
      <p>{(d.lines ?? []).map((l, i) => <span key={i} class={'s36-line' + (d.at?.includes(i) && (d as any).lit ? ' on' : '')}>{l} </span>)}</p>
    </div>
  )
}

export function Ask({ item }: { item: Item }) {
  const { tr } = useCopy()
  const d: D = item.data
  return (
    <div class="s36-q">
      {d.lines && <Text d={d} />}
      {d.fig && <Figure f={d.fig} />}
      {d.card && <div class="s36-card">{tr(d.card, filScience(d.card))}</div>}
      <h3 class="s36-ask">{tr(d.q, filScience(d.q))}</h3>
      <HearIt say={d.hear} />
    </div>
  )
}

export function Opt({ v, item }: { v: string | number; item: Item }) {
  const { tr, lang } = useCopy()
  const d: D = item.data
  const fil = d.fil?.[String(v)]
  return <span class={d.long ? 's36-opt long' : 's36-opt'}>{tr(v, fil ?? filScience(String(v)))}{lang === 'en' && fil && <small lang="fil">{fil}</small>}</span>
}

export const text = (it: Item) => { const d: D = it.data; return d.lines ? `${d.title}: ${d.q}` : d.ctx ? `${d.ctx}: ${d.q}` : d.q }

export function Print({ item }: { item: Item }) {
  const { tr } = useCopy()
  const d: D = item.data
  return (
    <span class="s36-print">
      {d.lines && d.first && <span class="s36-pstory"><b>{d.title}. </b>{d.lines.join(' ')}</span>}
      {d.fig && <Figure f={d.fig} small />}
      <span>{d.card ? <b>{tr(d.card, filScience(d.card))}. </b> : null}{tr(d.q, filScience(d.q))}</span>
      <span class="s36-popts">{item.options.map((o, i) => <span key={i}>{'abc'[i]}) {tr(o, d.fil?.[String(o)] ?? filScience(String(o)))}</span>)}</span>
    </span>
  )
}

export const speakOpt = (v: string | number, it: Item): [string, Lang] | null => (it.data.so && it.data.hear?.length ? [String(v), 'en'] : null)

export type El = JSX.Element
