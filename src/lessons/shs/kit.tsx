import { ReadingLine } from '../Guide'
import { useLessonSession } from '../session'
import { useCopy } from '../../Language'
// Shared pieces for the Senior High School (Grades 11 and 12) engines.
// Learners this age read well, so nothing is spoken: questions, passages and choices are on screen only.
// Every engine is made with `build`: it gives the unit loop the question, a worked solution for Learn,
// and a hint. Learn is the same for all: key ideas, a worked example step by step, then one to try.
import type { ComponentChildren, JSX } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import type { Skill } from '../../lib/skills'
import { Choices, fresh, shuffle, type Engine, type Item, type Mode } from '../parts'

export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
export const uniq = <T,>(a: T[]): T[] => [...new Set(a)]
export const rint = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))
/** A non-zero whole number from lo to hi. */
export const nz = (lo: number, hi: number) => { let v = 0; while (!v) v = rint(lo, hi); return v }
export const round2 = (n: number) => Math.round(n * 100) / 100

/** The answer and up to k − 1 wrong ones (first ones preferred), no repeats, in random order. `fill` tops up the list if the wrong ones run out. */
export function opts<T extends string | number>(answer: T, wrong: T[], k = 4, fill?: () => T): T[] {
  const out: T[] = [answer]
  for (const w of wrong) if (out.length < k && !out.includes(w) && w !== undefined && !(typeof w === 'number' && !Number.isFinite(w))) out.push(w)
  for (let i = 0; fill && out.length < k && i < 60; i++) { const w = fill(); if (!out.includes(w)) out.push(w) }
  return shuffle(out)
}

/** Numbers near n for filling up choices. */
export const nearFill = (n: number, step = 1) => () => n + step * pick([-3, -2, -1, 1, 2, 3])

/** −5 with a real minus sign, and 12,500 with a comma. */
export const num = (n: number) => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 4 })
export const peso = (n: number) => (n < 0 ? '−' : '') + '₱' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })

/** "3x − 4", "−x + 2", "x²" written from coefficients, highest power first: [a, b, c] is ax² + bx + c. */
export function poly(cs: number[], v = 'x'): string {
  const deg = cs.length - 1
  const parts: string[] = []
  cs.forEach((c, i) => {
    const p = deg - i
    if (!c) return
    const a = Math.abs(c)
    const body = p === 0 ? String(a) : `${a === 1 ? '' : a}${v}${p > 1 ? '^' + p : ''}`
    parts.push(parts.length ? `${c < 0 ? ' − ' : ' + '}${body}` : `${c < 0 ? '−' : ''}${body}`)
  })
  return parts.join('') || '0'
}
/** "+ 4" or "− 4" after a term. */
export const signed = (n: number) => (n < 0 ? ` − ${Math.abs(n)}` : n > 0 ? ` + ${n}` : '')

const SUP: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '−': '⁻', '-': '⁻', x: 'ˣ', n: 'ⁿ' }
/**
 * Maths written in a string: `x^2` and `2^{x+1}` are powers, `[[a|b]]` is the fraction a over b, `log_{2}` and `a_{n}` have subscripts.
 * `plain` turns it into one line of text for worksheets and the missed-questions list.
 */
export function plain(s: string): string {
  return s
    .replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, (_, a: string, b: string) => `${/^[\w√π.]+$/.test(a) ? a : '(' + a + ')'}/${/^[\w√π.]+$/.test(b) ? b : '(' + b + ')'}`)
    .replace(/\^\{([^}]*)\}/g, (_, e: string) => ([...e].every(ch => SUP[ch]) ? [...e].map(ch => SUP[ch]).join('') : `^(${e})`))
    .replace(/\^([−-]?\w)/g, (_, e: string) => ([...e].every(ch => SUP[ch]) ? [...e].map(ch => SUP[ch]).join('') : '^' + e))
    .replace(/_\{([^}]*)\}/g, '$1')
}

/** Draws a maths string (see `plain`) with real powers, subscripts and stacked fractions. */
export function M({ s }: { s: string }) {
  const out: (string | JSX.Element)[] = []
  const re = /\[\[([^|\]]*)\|([^\]]*)\]\]|\^\{([^}]*)\}|\^([−-]?\w)|_\{([^}]*)\}/g
  let at = 0, m: RegExpExecArray | null, k = 0
  while ((m = re.exec(s))) {
    if (m.index > at) out.push(s.slice(at, m.index))
    if (m[1] !== undefined) out.push(<span key={k++} class="shs-frac"><span><M s={m[1]} /></span><span><M s={m[2]} /></span></span>)
    else if (m[3] !== undefined || m[4] !== undefined) out.push(<sup key={k++}>{m[3] ?? m[4]}</sup>)
    else out.push(<sub key={k++}>{m[5]}</sub>)
    at = re.lastIndex
  }
  if (at < s.length) out.push(s.slice(at))
  return <span class="shs-m" aria-label={plain(s)}>{out}</span>
}

/** An answer choice: numbers two to a row, short maths two to a row, sentences one to a row. */
export function Opt({ v, show }: { v: string | number; show?: (v: string | number) => string }) {
  if (typeof v === 'number') return <span class="shs-n">{show ? show(v) : num(v)}</span>
  const s = show ? show(v) : v
  return s.length > 26 ? <span class="shs-opt">{s}</span> : <span class="shs-n"><M s={s} /></span>
}

/** The question card: a small label for the kind of question, the words, then a figure or table. */
export function Q({ tag, children, lang }: { tag?: string; children: ComponentChildren; lang?: string }) {
  return (
    <div class="shs-q" lang={lang === 'fil' ? 'fil' : undefined}>
      {tag && <small class="shs-tag">{tag}</small>}
      {children}
    </div>
  )
}

/** A quiet timer for timed-style reading: how long this question has taken, against a target pace. */
export function Pace({ target, lang }: { target: number; lang?: string }) {
  const { lang: ui } = useCopy()
  const [s, setS] = useState(0)
  const paused = useLessonSession()?.paused
  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setS(x => x + 1), 1000)
    return () => clearInterval(t)
  }, [paused])
  const mmss = (v: number) => `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`
  const over = s > target
  return (
    <p class={'shs-pace' + (over ? ' over' : '')} role="timer" aria-live="off">
      {ui === 'fil' || lang === 'fil' ? `Oras: ${mmss(s)} · mithiin: ${mmss(target)}` : `Time: ${mmss(s)} · aim for ${mmss(target)}`}
    </p>
  )
}

/** A short note in Learn: a heading and a sentence or two. */
export interface Note { h: string; p: string; kinds?: string[] }

/** What an SHS engine knows how to do. `build` turns it into an Engine for the unit loop. */
export interface Gen {
  /** One question. `kind` asks for a given kind of question (Learn uses it to give one like a missed question). */
  make(skill: Skill, c: any, kind?: string): Item
  /** Whole rounds, when questions come in groups (a passage with several questions). */
  items?(skill: Skill, c: any, n: number): Item[]
  /** The question above the choices. */
  Body(p: { item: Item; mode: Mode }): JSX.Element
  /** The worked solution, a step a line. */
  steps(item: Item): string[]
  hint(item: Item): string
  text(item: Item): string
  sheet: { how: string; blank: boolean }
  /** How an answer looks: ₱1,210 or 25%. Numbers and maths strings are drawn as they are if left out. */
  show?(v: string | number, item: Item): string
  /** Draws a choice when it is a picture (abstract reasoning). */
  option?(v: string | number, item: Item): JSX.Element
  print?(item: Item): JSX.Element
  input?(item: Item): { type?: 'number' | 'word' }
  /** Learn's words, by language: English is the default. */
  lang?(c: any): 'en' | 'fil'
}

const T = {
  en: { ideas: 'Key ideas', ex: 'Worked example', step: 'Show the next step', yours: 'Your turn', go: 'Start practice', next: 'Next', ans: 'Answer', why: 'How to get it', tryit: 'Pick an answer. You can try again.', again: 'Not yet. Try again.', yes: 'Yes, that is right.', also: 'Also', reteach: 'Let us look again at a question like the one you missed.' },
  fil: { ideas: 'Mahahalagang ideya', ex: 'Halimbawa', step: 'Ipakita ang susunod na hakbang', yours: 'Ikaw naman', go: 'Simulan ang pagsasanay', next: 'Susunod', ans: 'Sagot', why: 'Paano makukuha', tryit: 'Pumili ng sagot. Puwedeng subukan ulit.', again: 'Hindi pa. Subukan ulit.', yes: 'Tama.', also: 'Gayundin', reteach: 'Balikan natin ang tanong na tulad ng hindi mo nakuha.' },
}

/** Turns a Gen into an Engine: rounds of fresh questions, no speech, and the shared Learn. */
export function build(g: Gen): Engine {
  const show = (v: string | number, it: Item) => (g.show ? g.show(v, it) : typeof v === 'number' ? num(v) : v)
  return {
    items: (skill, c, n) => (g.items ? g.items(skill, c, n) : fresh(n, () => g.make(skill, c))),
    Ask: ({ item, mode }) => <g.Body item={item} mode={mode} />,
    hint: g.hint,
    text: g.text,
    sheet: g.sheet,
    input: g.input,
    option: (v, it) => (g.option ? g.option(v, it) : <Opt v={v} show={x => show(x, it)} />),
    // Grades 11 and 12: nothing is read aloud.
    speakOption: () => null,
    print: g.print,
    Learn: ({ skill, content, focus, onDone }) => <LearnFlow g={g} skill={skill} c={content} focus={focus} onDone={onDone} show={show} />,
  }
}

/** Key ideas, then a worked example revealed a step at a time, then one question to try with its solution. */
function LearnFlow({ g, skill, c, focus, onDone, show }: { g: Gen; skill: Skill; c: any; focus?: Item; onDone: () => void; show: (v: string | number, it: Item) => string }) {
  const { lessonLang } = useCopy()
  const lang = g.lang?.(c) ?? 'en'
  const t = T[lessonLang(lang)]
  const [ex] = useState<Item>(() => focus ?? g.make(skill, c))
  const [mine] = useState<Item>(() => {
    // A different question of the same kind to try.
    for (let i = 0; i < 30; i++) { const it = g.make(skill, c, ex.data?.kind); if (it.key !== ex.key) return it }
    return g.make(skill, c)
  })
  const notes: Note[] = (c?.notes ?? []) as Note[]
  const mineNotes = focus ? notes.filter(n => !n.kinds || n.kinds.includes(ex.data?.kind)) : notes
  const [page, setPage] = useState(mineNotes.length ? 0 : 1)
  const [shown, setShown] = useState(1)
  const [picked, setPicked] = useState<(string | number)[]>([])
  const steps = g.steps(ex)
  if (page === 0) {
    return (
      <div class="stage shs-learn">
        <h3>{t.ideas}</h3>
        {focus && <p class="note">{t.reteach}</p>}
        <ul class="shs-notes">{mineNotes.map((n, i) => <li key={i}><b><ReadingLine source={n.h} /></b> <ReadingLine source={n.p} format={s => <M s={s} />} /></li>)}</ul>
        <button class="btn next" onClick={() => setPage(1)}>{t.next}</button>
      </div>
    )
  }
  if (page === 1) {
    const all = shown >= steps.length
    return (
      <div class="stage shs-learn">
        <h3>{t.ex}</h3>
        <g.Body item={ex} mode="practice" />
        <ol class="shs-steps">{steps.slice(0, shown).map((s, i) => <li key={i}><M s={s} /></li>)}</ol>
        {all && <p class="shs-ans">{t.ans}: <b><M s={show(ex.answer, ex)} /></b></p>}
        {all ? <button class="btn next" onClick={() => setPage(2)}>{t.yours}</button>
          : <button class="btn alt next" onClick={() => setShown(shown + 1)}>{t.step}</button>}
      </div>
    )
  }
  const over = picked.includes(mine.answer)
  return (
    <div class="stage shs-learn">
      <h3>{t.yours}</h3>
      <g.Body item={mine} mode="practice" />
      <Choices options={mine.options} answer={mine.answer} picked={picked} onPick={v => setPicked([...picked, v])}
        render={v => (g.option ? g.option(v, mine) : <Opt v={v} show={x => show(x, mine)} />)} />
      <p class="say" aria-live="polite">{!picked.length ? t.tryit : over ? (picked[0] === mine.answer ? t.yes : '') : `${t.again} ${g.hint(mine)}`}</p>
      {over && (
        <div class="shs-why">
          <b>{t.why}</b>
          <ol class="shs-steps">{g.steps(mine).map((s, i) => <li key={i}><M s={s} /></li>)}</ol>
        </div>
      )}
      <button class="btn next" disabled={!over} onClick={onDone}>{t.go}</button>
    </div>
  )
}

/** A small table of data: a header row and rows of cells. */
export function Table({ head, rows, cap }: { head: string[]; rows: (string | number)[][]; cap?: string }) {
  return (
    <table class="shs-table">
      {cap && <caption>{cap}</caption>}
      <thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{typeof v === 'number' ? num(v) : v}</td>)}</tr>)}</tbody>
    </table>
  )
}

/** Names for word problems: Filipino first names, girls and boys. */
export const NAMES = ['Ana', 'Biboy', 'Carlo', 'Mika', 'Jasmin', 'Paolo', 'Rina', 'Migo', 'Tess', 'Nonoy', 'Inday', 'Dodong', 'Liza', 'Ramon', 'Joy', 'Kiko', 'Bea', 'Andres', 'Lorna', 'Jun']
/** Two different names. */
export const twoNames = () => { const s = shuffle(NAMES); return [s[0], s[1]] as const }
