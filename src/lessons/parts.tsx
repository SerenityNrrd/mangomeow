import type { JSX } from 'preact'
import type { Skill } from '../lib/skills'

/** One question. `data` belongs to the engine that made it. */
export interface Item { skill: string; key: string; options: (string | number)[]; answer: string | number; data: any }

/** How a round uses its questions: practice gives hints and is not scored; the others are recorded. */
export type Mode = 'check' | 'practice' | 'test' | 'review'

/** A lesson engine: everything the unit loop, review and worksheets need for one kind of skill. */
export interface Engine {
  /** `n` fresh questions, no repeats while there are enough to go round. */
  items(skill: Skill, content: any, n: number): Item[]
  /** The question itself, above the answer buttons. Practice shows the picture; tests show only the abstract form. */
  Ask(p: { item: Item; mode: Mode }): JSX.Element
  /** Shown after a wrong answer in practice. */
  hint(item: Item): string
  /** The question as plain text, for the missed-items list and printed worksheets. */
  text(item: Item): string
  /** Worksheet instruction (English, then Filipino), and whether each line gets a blank to write in. */
  sheet: { how: string; blank: boolean }
  /** Other ways to answer besides tapping a choice: saying it, typing it. None if left out. */
  input?(item: Item): { say?: boolean; type?: 'number' | 'word' }
  /** Concrete and pictorial teaching. `focus` is a missed question to reteach with. */
  Learn(p: { skill: Skill; content: any; focus?: Item; onDone: () => void }): JSX.Element
}

export function LessonBar({ step, of, onExit, label }: { step: number; of: number; onExit: () => void; label?: string }) {
  return (
    <div class="lbar">
      <button aria-label="Back to my road" onClick={onExit}>‹</button>
      <div class="prog" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={of} aria-valuenow={step}><i style={{ width: (step / of) * 100 + '%' }} /></div>
      {label && <small class="phase">{label}</small>}
    </div>
  )
}

/** Answer buttons. With `reveal`, one pick ends the question and the right answer is shown. */
export function Choices<T extends string | number>({ options, answer, picked, onPick, reveal }: { options: T[]; answer: T; picked: T[]; onPick: (v: T) => void; reveal?: boolean }) {
  const over = picked.includes(answer) || (reveal && picked.length > 0)
  return (
    <div class="ans">
      {options.map(o => {
        const cls = o === answer && over ? 'ok' : picked.includes(o) ? (o === answer ? 'ok' : 'no') : ''
        return <button key={o} disabled={over || picked.includes(o)} class={cls} onClick={() => onPick(o)}>{o}</button>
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
