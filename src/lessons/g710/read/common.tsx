// Shared pieces for the Grade 7 to 10 English and Filipino reading engines.
// These lessons speak nothing: Junior High learners read the passages and questions themselves.
// So every lesson's `say` in its pack is empty, and every engine returns null from speakOption.
import type { Lang } from '../../../lib/voice'
import { shuffle } from '../../parts'

export const any = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)]
export const uniq = <T,>(list: T[]): T[] => [...new Set(list)]
/** English or Filipino wording, by the lesson's language. */
export const tr = (lang: Lang, en: string, fil: string) => (lang === 'fil' ? fil : en)
/** The answer and up to `n - 1` wrong choices (picked at random from those given), no repeats, in random order. */
export const choices = (answer: string, wrong: string[], n = 4) =>
  shuffle([answer, ...shuffle(uniq(wrong.filter(w => w && w !== answer))).slice(0, n - 1)])
/** A weighted random pick: [value, weight] pairs. */
export function weighted<T>(list: [T, number][]): T {
  let r = Math.random() * list.reduce((s, [, w]) => s + w, 0)
  for (const [v, w] of list) { if ((r -= w) < 0) return v }
  return list[list.length - 1][0]
}
/** Capital first letter, for a phrase that starts a sentence. */
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
/** Words in a text, for reading time. */
export const wordCount = (s: string) => (s.match(/\S+/g) ?? []).length

/** An answer choice: a full line, left-aligned, one per row (sentences and labels alike). */
export const Opt = ({ v }: { v: string | number }) => <span class="r710-opt">{v}</span>

/** Strategy points at the top of a Learn step. */
export function Guide({ title, points }: { title: string; points: string[] }) {
  return (
    <div class="r710-guide">
      <h3>{title}</h3>
      <ul>{points.map((p, i) => <li key={i}>{p}</li>)}</ul>
    </div>
  )
}

/** Words in the content that should not break a lesson when the pack is incomplete. */
export const list = <T,>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : [])
