import { useLessonSession } from './session'
import { filScience } from './sci36/fil'
import { useCopy } from '../Language'
import { useEffect, useRef, useState } from 'preact/hooks'
import { classroom, localMedia } from '../lib/classroom'
import { HelperButton } from '../Helpers'
import type { JSX } from 'preact'
import type { Skill } from '../lib/skills'
import { picUrl, type Lang } from '../lib/voice'

/** One question. `data` belongs to the engine that made it. */
export interface Item { skill: string; key: string; options: (string | number)[]; answer: string | number; data: any }

// Keep answer keys and feedback consistent with the displayed options without changing grading values.
export function shown(value: string | number, item?: Item, lang: Lang = 'en'): string {
  const text = typeof value === 'number' && value < 0 ? `−${-value}` : String(value)
  if (lang === 'fil' && item && /^g[3-6]-sci-/.test(item.skill)) return item.data?.fil?.[text] ?? filScience(text)
  return text
}

/** How a round uses its questions: practice gives hints and is not scored; the others are recorded. */
export type Mode = 'check' | 'practice' | 'test' | 'review'

/** A lesson engine: everything the unit loop, review and worksheets need for one kind of skill. */
export interface Engine {
  /** `n` fresh questions, no repeats while there are enough to go round. */
  items(skill: Skill, content: any, n: number): Item[]
  /**
   * The question itself, above the answer buttons. Practice shows the picture; tests show only the abstract form.
   * `picking`: the child skipped the engine's own way of answering (`Act`) and now picks from the choices.
   */
  Ask(p: { item: Item; mode: Mode; picking?: boolean }): JSX.Element
  /** Shown after a wrong answer in practice. `picking`: the child skipped `Act` and is picking from the choices. */
  hint(item: Item, picking?: boolean, ui?: Lang): string
  /** The question as plain text, for the missed-items list and printed worksheets. */
  text(item: Item): string
  /**
   * Worksheet instruction (English, then Filipino), and whether each line gets a blank to write in.
   * `form`: a paper of its own instead of the question list: 'trace' (letters to trace on writing lines) or 'spell' (a spelling test).
   */
  sheet: { how: string; blank: boolean; form?: 'trace' | 'spell' }
  /** Other ways to answer besides tapping a choice: saying it, typing it, drawing it (see Input in Answer.tsx). None if left out. */
  input?(item: Item): { say?: boolean; type?: 'number' | 'word'; only?: boolean; draw?: boolean }
  /** Draws one answer choice when the choices are pictures, colors or shapes. Plain text if left out. */
  option?(value: string | number, item: Item): JSX.Element
  /** What to say when a choice is tapped: [text, language], or null. Says the choice itself if left out. Ignored for young learners, who hear praise instead. */
  speakOption?(value: string | number, item: Item): [string, Lang] | null
  /**
   * For questions answered by doing something instead of tapping (tracing a letter, see `input().draw`).
   * Calls `onAnswer` once with the answer when done, or with something else when it did not work out.
   * `onSkip` swaps it for the answer choices, for a child who can't do it this way. `done`: the question is over.
   */
  Act?(p: { item: Item; mode: Mode; done: boolean; onAnswer: (v: string | number) => void; onSkip: () => void }): JSX.Element
  /** One question as printed on a worksheet, when plain text is not enough (pictures). `text` is used if left out. */
  print?(item: Item, ui?: Lang): JSX.Element
  /** Concrete and pictorial teaching. `focus` is a missed question to reteach with. */
  Learn(p: { skill: Skill; content: any; focus?: Item; onDone: () => void }): JSX.Element
}

export function LessonBar({ step, of, onExit, label, exitLabel }: { step: number; of: number; onExit: () => void; label?: string; exitLabel?: string }) {
  const { tr } = useCopy()
  const session = useLessonSession()
  const phase = useRef<HTMLHeadingElement>(null)
  const previous = useRef(label)
  useEffect(() => {
    if (session && !session.paused && label !== previous.current) {
      phase.current?.focus({ preventScroll: true })
      if (phase.current && phase.current.getBoundingClientRect().top < 0) scrollTo(0, 0)
    }
    previous.current = label
  }, [label, session?.paused])
  return (
    <div class="lbar">
      {!session && <button aria-label={exitLabel ?? tr('Back to my road', 'Bumalik sa mga aralin ko')} onClick={onExit}>‹</button>}
      <div class="prog" role="progressbar" aria-label={label ?? tr('Lesson progress', 'Pag-unlad sa aralin')} aria-valuemin={0} aria-valuemax={of} aria-valuenow={step}><i style={{ width: (step / of) * 100 + '%' }} /></div>
      {label && <h2 class="phase" ref={phase} tabIndex={session ? -1 : undefined}>{label}</h2>}
      {session && !label && <h2 class="visually-hidden">{tr('Lesson progress', 'Pag-unlad sa aralin')}</h2>}
      {label && !session?.focus && <HelperButton/>}
    </div>
  )
}

/** A picture from the packs (media/pics). Downloaded with the week's lessons, so it shows offline. */
export function Pic({ name, alt, size = 64, class: cls }: { name: string; alt: string; size?: number; class?: string }) {
  const [source, setSource] = useState<string>()
  useEffect(() => {
    if (!classroom) return
    let active = true
    setSource(undefined)
    localMedia(picUrl(name)).then(url => { if (active) setSource(url) }).catch(() => {})
    return () => { active = false }
  }, [name])
  return <img class={'pic' + (cls ? ' ' + cls : '')} src={classroom ? source : picUrl(name)} alt={alt} width={size} height={size} draggable={false} />
}

/** Answer buttons. With `reveal`, one pick ends the question and the right answer is shown. `render` draws a choice (pictures). */
export function Choices<T extends string | number>({ options, answer, picked, onPick, reveal, render }: { options: T[]; answer: T; picked: T[]; onPick: (v: T) => void; reveal?: boolean; render?: (v: T) => JSX.Element }) {
  const over = picked.includes(answer) || (reveal && picked.length > 0)
  return (
    <div class="ans">
      {options.map(o => {
        const cls = o === answer && over ? 'ok' : picked.includes(o) ? (o === answer ? 'ok' : 'no') : ''
        return <button key={o} disabled={over || picked.includes(o)} class={cls} onClick={() => onPick(o)}>{render ? render(o) : o}</button>
      })}
    </div>
  )
}

export const rand = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))
export const shuffle = <T,>(a: T[]) => a.map(v => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(x => x[1])

/** Draws questions from `make` until there are `n`, avoiding repeats while it can. */
export function fresh(n: number, make: () => Item): Item[] {
  const out: Item[] = []
  const seen = new Set<string>()
  for (let tries = 0; out.length < n && tries < n * 40; tries++) {
    const it = make()
    if (!seen.has(it.key)) { seen.add(it.key); out.push(it) }
  }
  while (out.length < n) out.push(make())
  return out
}
