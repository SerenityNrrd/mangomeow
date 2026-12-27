import { ReadingLine } from '../Guide'
import { useCopy } from '../../Language'
// The Grade 7 to 10 science engine. One engine plays every unit in the band: each lesson pack says which
// kinds of question to mix (`mix`) and holds the unit's own material: a bank of concept questions with
// explanations, word lists to sort, orders to follow, experiments and data sets, and the Learn cards.
// Question kinds: concept multiple choice, calculations (typed or tapped, units shown), diagram reading
// (cell, atom, Punnett square, motion graph, wave, plate boundary) and reading data from a table or graph.
// No audio: learners this age read the questions. Each unit's Learn ends with a safe activity to try at home.
import { useState } from 'preact/hooks'
import type { Skill } from '../../lib/skills'
import { Choices, fresh, rand, shuffle, type Engine, type Item } from '../parts'
import { cellDoes, fmt, GENS, pick, type Made, type Table } from './gens'
import { figText, FigView, type CellPart, type Fig } from './figs'

/** A concept question written in the pack: answer, three or more wrong choices, and why. */
export interface BankQ { q: string; a: string; o: string[]; why: string; h?: string; t?: string; u?: 1; pre?: string; fig?: Fig; table?: Table }
export interface Card { h: string; p: string[]; fig?: Fig; parts?: { id: string; name: string; does: string }[]; steps?: string[]; terms?: [string, string][]; tags?: string[] }
export interface Lab { title: string; need: string[]; steps: string[]; safe: string; see: string }
export interface SciContent {
  say: { en: string[]; fil: string[] }
  /** Kinds of question and how often each comes up: ['bank', 5], ['speed', 2]. */
  mix: [string, number][]
  bank: BankQ[]
  learn: Card[]
  lab?: Lab
  [more: string]: unknown
}

function weighted(list: [string, number][]): string {
  let r = Math.random() * list.reduce((s, [, w]) => s + w, 0)
  for (const [v, w] of list) if ((r -= w) < 0) return v
  return list[list.length - 1][0]
}

const fromBank = (c: SciContent, i: number): Made => {
  const b = c.bank[i]
  return { gen: 'bank', key: 'b' + i, q: b.q, a: b.a, o: b.o, why: b.why, hint: b.h, t: b.t, ups: b.u === 1, pre: b.pre, fig: b.fig, table: b.table }
}

/** One question of the kind `gen` (or any kind in the unit's mix). */
export function makeOne(c: SciContent, gen?: string): Made {
  const g = gen ?? weighted(c.mix)
  if (g === 'bank' || !GENS[g]) return fromBank(c, rand(0, c.bank.length - 1))
  return GENS[g](c)
}

/** The answer and three wrong choices (common mistakes first), no repeats. Numbers stay positive. */
export function choose(a: string | number, wrong: (string | number)[]): (string | number)[] {
  const out: (string | number)[] = [a]
  const ok = (w: string | number) => (typeof a === 'number' ? typeof w === 'number' && Number.isFinite(w) && w > 0 : typeof w === 'string' && w.length > 0)
  for (const w of wrong) if (out.length < 4 && ok(w) && !out.includes(w)) out.push(w)
  if (typeof a === 'number') for (const w of [a + 1, a * 10, a + 2, a * 2, a + 3]) if (out.length < 4 && !out.includes(w)) out.push(w)
  return shuffle(out)
}

const toItem = (skill: string, m: Made): Item => ({ skill, key: m.key, answer: m.a, options: choose(m.a, m.o), data: m })

/** A number with its unit: 25%, 400×, 6 m/s. */
export const withUnit = (v: string | number, unit?: string) => (typeof v !== 'number' ? v : !unit ? fmt(v) : unit === '%' || unit === '×' ? `${fmt(v)}${unit}` : `${fmt(v)} ${unit}`)

export function DataTable({ t }: { t: Table }) {
  return (
    <table class="s710-table">
      <thead><tr>{t.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{t.rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{typeof v === 'number' ? fmt(v) : v}</td>)}</tr>)}</tbody>
    </table>
  )
}
const tableText = (t: Table) => `(${t.head.join(' | ')}: ${t.rows.map(r => r.map(v => (typeof v === 'number' ? fmt(v) : v)).join(' | ')).join('; ')})`

/** The question text; a second line (after a line break) is an equation. */
function QText({ q }: { q: string }) {
  const [head, eq] = q.split('\n')
  return <><p class="s710-ask">{head}</p>{eq && <p class="s710-eqn">{eq}</p>}</>
}

function Question({ d }: { d: Made }) {
  const { tr: copy } = useCopy()
  return (
    <div class="s710-q">
      {d.ups && <p class="s710-ups">{copy('Entrance-test style', 'Gaya sa pagsusulit sa pagpasok')}</p>}
      {d.pre && <p class="s710-pre">{d.pre}</p>}
      {d.fig && <FigView fig={d.fig} />}
      {d.table && <DataTable t={d.table} />}
      <QText q={d.q} />
      {typeof d.a === 'number' && d.unit && <p class="note">Answer in {d.unit === '×' ? 'times (×)' : d.unit}. No calculator needed.</p>}
    </div>
  )
}

const Opt = ({ v, unit }: { v: string | number; unit?: string }) => {
  const s = withUnit(v, unit)
  return <span class={'s710-opt' + (String(s).length > 22 ? ' long' : '')}>{s}</span>
}

/** The question as it reads, so a round never asks the same words twice (a sort item asks the same thing with new choices). */
const stem = (d: Made) => [d.pre, d.q, JSON.stringify(d.fig ?? ''), JSON.stringify(d.table ?? '')].join('|')

/** Like fresh(), but no two questions in a round read the same either, while there are enough to go round. */
function round(n: number, make: () => Item): Item[] {
  const out: Item[] = []
  const keys = new Set<string>()
  const stems = new Set<string>()
  for (let tries = 0; out.length < n && tries < n * 60; tries++) {
    const it = make()
    const s = stem(it.data as Made)
    if (!keys.has(it.key) && !stems.has(s)) { keys.add(it.key); stems.add(s); out.push(it) }
  }
  return out.length < n ? [...out, ...fresh(n - out.length, () => { let it = make(); for (let i = 0; i < 40 && keys.has(it.key); i++) it = make(); keys.add(it.key); return it })] : out
}

export const sciEngine: Engine = {
  items: (skill, c: SciContent, n) => round(n, () => toItem(skill.id, makeOne(c))),
  Ask: ({ item }) => <Question d={item.data as Made} />,
  hint: it => (it.data as Made).hint ?? (it.data as Made).why,
  text(it) {
    const d = it.data as Made
    return [d.pre, d.fig && figText(d.fig), d.table && tableText(d.table), d.q.replace('\n', ' ')].filter(Boolean).join(' ')
  },
  sheet: { how: 'Choose the best answer. Show your working for calculations. Piliin ang pinakamahusay na sagot. Ipakita ang solusyon sa mga kalkulasyon.', blank: false },
  input: it => (typeof it.answer === 'number' ? { type: 'number' } : {}),
  option: (v, it) => <Opt v={v} unit={(it.data as Made).unit} />,
  // Older learners read the choices; nothing is said aloud.
  speakOption: () => null,
  print(it) {
    const d = it.data as Made
    return (
      <span class="s710-print">
        {d.pre && <span>{d.pre}</span>}
        {d.fig && <FigView fig={d.fig} />}
        {d.table && <DataTable t={d.table} />}
        <span><b>{d.q.split('\n')[0]}</b>{d.q.includes('\n') && <> <span class="s710-eqn">{d.q.split('\n')[1]}</span></>}</span>
        <span class="s710-popts">{it.options.map((o, i) => <span key={i}>{'abcd'[i]}) {withUnit(o, d.unit)}</span>)}</span>
      </span>
    )
  },
  Learn: SciLearn,
}

/** One Learn card: a few short points, maybe a figure to explore, a worked example or key words. */
function CardView({ card }: { card: Card }) {
  const { tr: copy } = useCopy()
  const [on, setOn] = useState<string>()
  const part = card.parts?.find(p => p.id === on)
  const fig = card.fig && card.fig.f === 'cell' && on ? { ...card.fig, hi: on as CellPart } : card.fig
  return (
    <div class="s710-card">
      <h3>{card.h}</h3>
      <ul class="s710-pts">{card.p.map((t, i) => <li key={i}>{t}</li>)}</ul>
      {fig && <FigView fig={fig} />}
      {card.parts && (
        <>
          <p class="note">{copy('Tap a part to see what it does.', 'Pindutin ang bahagi para makita ang gawain nito.')}</p>
          <div class="s710-parts">{card.parts.map(p => <button key={p.id} type="button" class={'pill' + (on === p.id ? ' on' : '')} aria-pressed={on === p.id} onClick={() => setOn(p.id)}>{p.name}</button>)}</div>
          <p class="s710-why" aria-live="polite">{part ? <><b>{part.name}:</b> {part.does}</> : ' '}</p>
        </>
      )}
      {card.steps && <ol class="s710-steps">{card.steps.map((s, i) => <li key={i}><ReadingLine source={s} /></li>)}</ol>}
      {card.terms && <dl class="s710-terms">{card.terms.map(([t, m]) => <div key={t}><dt>{t}</dt><dd>{m}</dd></div>)}</dl>}
    </div>
  )
}

/** Answer one question with the explanation shown after: retries allowed, nothing recorded. */
function TryOne({ item, onDone, label }: { item: Item; onDone: () => void; label: string }) {
  const { tr: copy } = useCopy()
  const [picked, setPicked] = useState<(string | number)[]>([])
  const d = item.data as Made
  const over = picked.includes(item.answer)
  const wrong = picked.length > 0 && !over
  return (
    <>
      <Question d={d} />
      <Choices options={item.options} answer={item.answer} picked={picked} onPick={v => setPicked([...picked, v])} render={v => <Opt v={v} unit={d.unit} />} />
      <p class="say" aria-live="polite">{over ? (picked.length === 1 ? 'Tama! Right.' : 'Yes, that’s it.') : wrong ? d.hint ?? 'Not quite. Read it once more.' : ''}</p>
      {over && <p class="s710-why"><b>{copy('Why:', 'Paliwanag')}</b> <ReadingLine source={d.why} /></p>}
      <button class="btn next" disabled={!over} onClick={onDone}>{label}</button>
    </>
  )
}

function LabView({ lab }: { lab: Lab }) {
  const { tr: copy } = useCopy()
  return (
    <div class="s710-card">
      <p class="eyebrow">{copy('Try at home, with a grown-up', 'Subukan sa bahay kasama ang nakatatanda')}</p>
      <h3>{lab.title}</h3>
      <p><b>{copy('You need:', 'Kailangan mo')}</b> {lab.need.join(', ')}.</p>
      <ol class="s710-steps">{lab.steps.map((s, i) => <li key={i}><ReadingLine source={s} /></li>)}</ol>
      <p><b>{copy('What to look for:', 'Obserbahan')}</b> {lab.see}</p>
      <p class="s710-safe"><b>{copy('Stay safe:', 'Mag-ingat')}</b> {lab.safe}</p>
    </div>
  )
}

/** The cards of the unit, one try with an explanation, and the home activity. With a missed question (`focus`):
 *  that question explained, the card that teaches it, and a similar question to try. */
function SciLearn({ skill, content: c, focus, onDone }: { skill: Skill; content: SciContent; focus?: Item; onDone: () => void }) {
  const { tr: copy } = useCopy()
  const f = focus?.data as Made | undefined
  const [plan] = useState(() => {
    if (f) {
      const tag = f.t ?? f.gen
      const card = c.learn.findIndex(k => k.tags?.includes(tag))
      return { cards: card >= 0 ? [card] : [], focus: true }
    }
    return { cards: c.learn.map((_, i) => i), focus: false }
  })
  const [tryItem] = useState(() => {
    if (!f) return toItem(skill.id, makeOne(c))
    // A similar question: same kind, and for concept questions the same topic when there is one.
    if (f.gen === 'bank') {
      const same = c.bank.map((b, i) => (b.t && b.t === f.t && 'b' + i !== f.key ? i : -1)).filter(i => i >= 0)
      return toItem(skill.id, fromBank(c, same.length ? pick(same) : rand(0, c.bank.length - 1)))
    }
    for (let i = 0; i < 20; i++) { const m = makeOne(c, f.gen); if (m.key !== f.key) return toItem(skill.id, m) }
    return toItem(skill.id, makeOne(c, f.gen))
  })
  const steps = [...(plan.focus ? ['focus'] : []), ...plan.cards.map(i => 'card' + i), 'try', ...(!plan.focus && c.lab ? ['lab'] : [])]
  const [at, setAt] = useState(0)
  const step = steps[at]
  const next = () => (at + 1 < steps.length ? setAt(at + 1) : onDone())
  const last = at === steps.length - 1
  let body
  if (step === 'focus' && f && focus) {
    body = (
      <>
        <p class="eyebrow">{copy('Let’s look again', 'Balikan natin')}</p>
        <Question d={f} />
        <p class="s710-ans">{copy('Answer:', 'Sagot')} <b>{withUnit(focus.answer, f.unit)}</b></p>
        <p class="s710-why"><b>{copy('Why:', 'Paliwanag')}</b> <ReadingLine source={f.why} /></p>
        {f.fig?.f === 'cell' && f.fig.labels && <ul class="s710-pts">{Object.entries(f.fig.labels).sort((x, y) => String(x[1]).localeCompare(String(y[1]))).map(([p, L]) => <li key={p}><b>{L}</b>: {p}, which {cellDoes[p as CellPart]}</li>)}</ul>}
        <button class="btn next" onClick={next}>{copy('Next', 'Susunod')}</button>
      </>
    )
  } else if (step?.startsWith('card')) {
    body = <><CardView key={step} card={c.learn[Number(step.slice(4))]} /><button class="btn next" onClick={next}>{copy('Next', 'Susunod')}</button></>
  } else if (step === 'try') {
    body = <><p class="eyebrow">{f ? copy('Now a similar one', 'Subukan ang kahalintulad na tanong') : copy('Try one', 'Subukan mo')}</p><TryOne item={tryItem} onDone={next} label={last ? copy('Start practice', 'Simulan ang pagsasanay') : copy('Next', 'Susunod')} /></>
  } else {
    body = <><LabView lab={c.lab!} /><button class="btn next" onClick={onDone}>{copy('Start practice', 'Simulan ang pagsasanay')}</button></>
  }
  return <div class="stage s710">{body}</div>
}
