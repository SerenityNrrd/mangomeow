import { useCopy } from '../../../Language'
// Shared pieces for the Grade 2 and 3 reading engines: picking helpers, the "Hear it" button,
// and the two-language wording. Every phrase an engine says must be listed in its lesson's `say` in the pack;
// each engine exports a `...Phrases(content)` function that lists them, so the pack can be checked.
import { useEffect } from 'preact/hooks'
import { speakAll } from '../../../lib/speak'
import type { Lang } from '../../../lib/voice'
import { shuffle } from '../../parts'

/** Phrases to say in a row, each in its own language. */
export type Say = [string, Lang][]
/** Every phrase a lesson can say, by language. */
export type Phrases = Record<Lang, string[]>

export const any = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)]
export const uniq = <T,>(list: T[]): T[] => [...new Set(list)]
/** Up to `n` entries of `pool` that pass `ok`, in random order. */
export const pick = <T,>(pool: T[], n: number, ok: (t: T) => boolean = () => true) => shuffle(pool.filter(ok)).slice(0, n)
/** English or Filipino wording, by the lesson's language. */
export const tr = (lang: Lang, en: string, fil: string) => (lang === 'fil' ? fil : en)
/** The answer and wrong choices (first ones preferred), no repeats, in random order. */
export const choices = (answer: string, wrong: string[], n = 3) => shuffle([answer, ...uniq(wrong.filter(w => w !== answer)).slice(0, n - 1)])
/** A weighted random pick: [value, weight] pairs. */
export function weighted<T>(list: [T, number][]): T {
  let r = Math.random() * list.reduce((s, [, w]) => s + w, 0)
  for (const [v, w] of list) { if ((r -= w) < 0) return v }
  return list[list.length - 1][0]
}
export const emptyPhrases = (): Phrases => ({ en: [], fil: [] })

/** Says it once the screen is up, and again whenever `key` changes. Nothing if `say` gives nothing. */
export function useSay(say: () => Say, key: unknown) {
  useEffect(() => {
    const s = say()
    if (!s.length) return
    const t = setTimeout(() => speakAll(s), 350)
    return () => clearTimeout(t)
  }, [key])
}

const Speaker = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
    <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" />
  </svg>
)

/** A button that says something again: the word, the sound, or a whole story sentence by sentence. */
export function HearBtn({ say, lang, label }: { say: () => Say; lang: Lang; label?: string }) {
  const { lessonLang } = useCopy()
  return <button class="btn alt hear r23-hear" onClick={() => speakAll(say())}><Speaker />{label ?? tr(lessonLang(lang), 'Hear it again', 'Pakinggan muli')}</button>
}

/** A word as an answer choice: smaller type than the default, so long words fit three across on a phone. */
export const OptWord = ({ v }: { v: string | number }) => <span class="r23-w">{v}</span>
