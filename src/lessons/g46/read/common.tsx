// Shared pieces for the Grade 4 to 6 reading engines (English and Filipino).
// These lessons say nothing aloud: learners from Grade 4 up read the questions and passages themselves,
// so a week's download stays small. Each engine's `...Phrases` returns empty lists for the pack's `say`.
import type { JSX } from 'preact'
import type { Lang } from '../../../lib/voice'
import { shuffle } from '../../parts'

export { any, choices, pick, tr, uniq, weighted } from '../../g23/read/common'
export type Phrases = Record<Lang, string[]>
/** A gap in a sentence, drawn as a line. */
export const BLANK = '_____'
export const noPhrases = (): Phrases => ({ en: [], fil: [] })

/** A short "how to learn this" card shown at the start of Learn: what the skill is, and its key terms. */
export interface Teach { title: string; intro: string; points: [string, string][] }

/** The answer and up to `n - 1` wrong choices (first ones preferred), no repeats, in random order. */
export const options = (answer: string, wrong: string[], n = 4) => shuffle([answer, ...[...new Set(wrong.filter(w => w !== answer))].slice(0, n - 1)])

/** Punctuation around a word, so "Ana," and “Siya are the words Ana and Siya. */
export const bare = (w: string) => w.replace(/^[“”"‘’'(¿¡]+|[“”"’'),.!?;:]+$/g, '')
/** The sentence as text with the word at `at` in [brackets], punctuation left outside: [ilog]. */
export const bracketAt = (s: string, at: number) => s.split(' ').map((t, i) => {
  if (i !== at) return t
  const b = bare(t), j = t.indexOf(b)
  return `${t.slice(0, j)}[${b}]${t.slice(j + b.length)}`
}).join(' ')
/** The words of a sentence as written, split at spaces. */
export const tokens = (s: string) => s.split(' ')
/** Where a word stands in a sentence (first match, ignoring punctuation), or -1. */
export const wordAt = (s: string, w: string) => tokens(s).findIndex(t => bare(t) === w)

/** A sentence with one word (by position) underlined and bold, and an optional blank drawn as a line. */
export function Marked({ s, at, cls = 'r46-sent' }: { s: string; at?: number; cls?: string }) {
  const ts = tokens(s)
  return (
    <p class={cls}>
      {ts.map((t, i) => {
        const space = i < ts.length - 1 ? ' ' : ''
        if (t.includes(BLANK)) {
          const [a, b] = t.split(BLANK)
          return <span key={i}>{a}<span class="r46-blank" role="img" aria-label="blank" />{b}{space}</span>
        }
        if (i !== at) return <span key={i}>{t}{space}</span>
        // Keep punctuation outside the underline.
        const w = bare(t)
        const k = t.indexOf(w)
        return <span key={i}>{t.slice(0, k)}<u class="r46-mark">{w}</u>{t.slice(k + w.length)}{space}</span>
      })}
    </p>
  )
}

/** A phrase inside a sentence, highlighted (a clue in context). Plain sentence if the phrase is not there. */
export function Lit({ s, part, cls = 'r46-sent' }: { s: string; part?: string; cls?: string }): JSX.Element {
  const i = part ? s.indexOf(part) : -1
  if (!part || i < 0) return <p class={cls}>{s}</p>
  return <p class={cls}>{s.slice(0, i)}<mark class="r46-clue">{part}</mark>{s.slice(i + part.length)}</p>
}

/** A long answer choice (a sentence): one per row, left aligned. */
export const Opt = ({ v }: { v: string | number }) => <span class="r46-opt">{v}</span>
/** A one- or two-word answer choice. */
export const OptWord = ({ v }: { v: string | number }) => <span class="r46-w">{v}</span>
/** Long choices get a row each; short ones sit side by side. */
export const optFor = (opts: (string | number)[]) => (opts.some(o => String(o).length > 18) ? Opt : OptWord)

/** Options as printed on a worksheet: a) b) c) d). */
export const PrintOpts = ({ opts }: { opts: (string | number)[] }) => (
  <span class="r46-popts">{opts.map((o, i) => <span key={i}>{'abcd'[i]}) {o}</span>)}</span>
)
