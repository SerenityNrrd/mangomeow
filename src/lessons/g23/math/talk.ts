// What the Grade 2 and 3 math lessons say aloud, built from recorded clips.
// A phrase in a pack may have slots ("What is {a} plus {b}?"): the fixed words between slots are clips
// (listed in the pack's `say`), and each slot is a clip of its own: a name, a thing, or a number.
// Big numbers are said in parts, so a few clips cover every number to 10,000:
// 4,352 is "4000" + "300" + "52" ("four thousand", "three hundred", "fifty-two"). Numbers are said in English,
// as most Filipino schools and homes count.
import type { Lang } from '../../../lib/voice'

export type Part = [string, Lang]
/** A phrase in English, and in Filipino where the pack gives one. Either may have {slots}. */
export interface Say { en: string; fil?: string }
/** A slot's value: a number (shown with a comma from 1,000, said in parts), a word, or ready-made text and clips. */
export type Val = string | number | { text: string; parts: Part[] }
/** A question or instruction, ready to show and to say. */
export interface Line { templates?: {text:string; vals:Record<string,Val>}[]; en: string; fil?: string; hear: Part[]; hearFil?: Part[] }

/** 4352 → "4,352". */
export const fmt = (n: number) => (n >= 1000 ? n.toLocaleString('en-US') : String(n))

/** The clips that say a whole number from 0 to 10,000: thousands, hundreds, then the rest. */
export function numParts(n: number): string[] {
  if (n <= 0) return ['0']
  const out: string[] = []
  const th = Math.floor(n / 1000), h = Math.floor((n % 1000) / 100), r = n % 100
  if (th) out.push(String(th * 1000))
  if (h) out.push(String(h * 100))
  if (r) out.push(String(r))
  return out
}
export const nums = (n: number): Part[] => numParts(n).map(t => [t, 'en'])

/** Every number clip needed to say the numbers 0 to `max`. */
export function numClips(max: number): string[] {
  const out = new Set<string>()
  for (let i = 0; i <= Math.min(max, 100); i++) out.add(String(i))
  for (let h = 100; h <= Math.min(max, 900); h += 100) out.add(String(h))
  for (let t = 1000; t <= Math.min(max, 10000); t += 1000) out.add(String(t))
  return [...out]
}

const SLOT = /(\{\w+\})/
const ONE = /^\{(\w+)\}$/
/** A fixed piece of a phrase as it is recorded: no leading punctuation, nothing if it has no letters. */
const clip = (p: string) => (/[a-z0-9]/i.test(p) ? p.replace(/^[\s,.;:!?)]+/, '').trim() : '')

/** The fixed words of a phrase, each one clip. Used to list a pack's `say`. */
export const pieces = (tpl: string): string[] => tpl.split(SLOT).filter(p => !ONE.test(p)).map(clip).filter(Boolean)

/** Fills a phrase's slots, giving the text to show and the clips to play. */
export function fill(tpl: string, vals: Record<string, Val>, lang: Lang): { text: string; parts: Part[] } {
  let text = ''
  const parts: Part[] = []
  for (const p of tpl.split(SLOT)) {
    const m = p.match(ONE)
    const v = m ? vals[m[1]] : undefined
    if (m && v !== undefined) {
      if (typeof v === 'number') { text += fmt(v); parts.push(...nums(v)) }
      else if (typeof v === 'string') { text += v; parts.push([v, lang]) }
      else { text += v.text; parts.push(...v.parts) }
    } else {
      text += p
      const c = clip(p)
      if (c) parts.push([c, lang])
    }
  }
  return { text, parts }
}

/** A phrase in both languages, filled. `fil` values may differ (a thing's Filipino word). */
export function line(say: Say, vals: Record<string, Val> = {}, filVals?: Record<string, Val>): Line {
  const templates = [{text:say.en, vals}]
  const en = fill(say.en, vals, 'en')
  if (!say.fil) return { templates, en: en.text, hear: en.parts }
  const fil = fill(say.fil, { ...vals, ...filVals }, 'fil')
  return { templates, en: en.text, fil: fil.text, hear: en.parts, hearFil: fil.parts }
}

/** Two lines read one after the other (a story, then its question). */
export function join(a: Line, b: Line): Line {
  return {
    templates: a.templates && b.templates ? [...a.templates,...b.templates] : undefined,
    en: `${a.en} ${b.en}`,
    fil: a.fil || b.fil ? [a.fil, b.fil].filter(Boolean).join(' ') : undefined,
    hear: [...a.hear, ...b.hear],
    hearFil: a.hearFil || b.hearFil ? [...(a.hearFil ?? []), ...(b.hearFil ?? [])] : undefined,
  }
}

/** The answer choice said aloud when tapped, only when one clip says it (small numbers, round hundreds). */
export function sayChoice(v: string | number): Part | null {
  if (typeof v !== 'number') return null
  const p = numParts(v)
  return p.length === 1 ? [p[0], 'en'] : null
}
