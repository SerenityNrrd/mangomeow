import { useCopy } from '../../../Language'
// Shared pieces for the early reading engines: spoken instructions, the big "Hear it again" button,
// picture choices and the plain helpers that pick questions.
import { useEffect } from 'preact/hooks'
import { speakAll } from '../../../lib/speak'
import type { Lang } from '../../../lib/voice'
import { Pic, shuffle } from '../../parts'

/** One entry of a list, at random. */
export const any = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)]

/** Phrases to say in a row, each in its own language. Every one must be listed in the lesson's `say` in its pack. */
export type Say = [string, Lang][]
/** Every phrase a lesson can say, by language: what the pack's `say` must hold. */
export type Phrases = Record<Lang, string[]>

/** A word with its picture (a file in packs/media/pics, like 'read/dog'). `g` groups words so wrong choices come from the same group. */
export interface PicWord { w: string; pic: string; g?: string }

/** Says it once the screen is up, and again whenever `key` changes. */
export function useSay(say: () => Say, key: unknown) {
  useEffect(() => { const t = setTimeout(() => speakAll(say()), 350); return () => clearTimeout(t) }, [key])
}

const Speaker = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
    <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" />
  </svg>
)

export const AGAIN: Record<Lang, string> = { en: 'Hear it again', fil: 'Pakinggan muli' }

/** The big button that says the question again. */
export function HearBtn({ say, lang, label }: { say: () => Say; lang: Lang; label?: string }) {
  const { tr } = useCopy()
  return <button class="btn sun er-hear" onClick={() => speakAll(say())}><Speaker />{label ?? tr(AGAIN[lang], AGAIN.fil)}</button>
}

/** A smaller button for a second thing to hear (the names of the pictures, the syllables). */
export function HearMore({ say, label }: { say: () => Say; label: string }) {
  return <button class="btn alt er-more" onClick={() => speakAll(say())}><Speaker />{label}</button>
}

/** Up to `n` entries of `pool` that pass `ok`, in random order. */
export const pick = <T,>(pool: T[], n: number, ok: (t: T) => boolean) => shuffle(pool.filter(ok)).slice(0, n)

/** A picture big enough for small fingers, as an answer choice. */
export const OptPic = ({ name, alt }: { name: string; alt: string }) => <Pic name={name} alt={alt} size={96} class="er-opt" />

/** One worksheet line of pictures. */
export function PicRow({ pics, lead }: { pics: [string, string][]; lead?: string }) {
  return (
    <span class="er-print">
      {lead && <b>{lead}</b>}
      {pics.map(([name, alt]) => <Pic key={name} name={name} alt={alt} size={56} />)}
    </span>
  )
}

/** A tick on a card that has been heard. */
export const Heard = ({ on }: { on: boolean }) => <i class={'er-tick' + (on ? ' on' : '')} aria-hidden="true" />
