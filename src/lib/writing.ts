// Content and spoken phrases for the writing lessons: tracing letters and numerals ('trace') and
// "hear it, spell it" ('spell'). Data and plain functions only: the server tests check each pack's `say` list against it,
// so every phrase the lessons say has a recorded clip once `npm run voices` has run.
import { capital } from './strokes.js'
import type { Lang } from './voice.js'

/**
 * A tracing unit. `glyphs` in teaching order (a letter, a numeral, or a run like ng or 10).
 * `cases`: 'both' traces the capital and the small letter. `names`: how to say a letter whose name is not its shape (ñ: enye).
 */
export interface TraceContent { lang: Lang; glyphs: string[]; cases?: 'both' | 'small'; names?: Record<string, string>; say?: Record<Lang, string[]> }

/** Every form a child traces, in teaching order: M then m when both cases are taught. */
export const traceForms = (c: TraceContent): string[] => (c.cases === 'both' ? c.glyphs.flatMap(g => [capital(g), g]) : c.glyphs.slice())

export const isNumeral = (g: string) => /^\d+$/.test(g)
const isCapital = (g: string) => g !== g.toLowerCase()

/** What a form is called, for people: "capital M", "small m", "number 3". */
export function formName(g: string, lang: Lang): string {
  if (isNumeral(g)) return lang === 'fil' ? `bilang ${g}` : `number ${g}`
  return lang === 'fil' ? `${isCapital(g) ? 'malaking' : 'maliit na'} titik ${g}` : `${isCapital(g) ? 'capital' : 'small'} ${g}`
}

/** The instruction for one form, as said aloud: [text, language]. */
export function traceAsk(g: string, c: TraceContent): [string, Lang] {
  const said = c.names?.[g.toLowerCase()] ?? g
  if (isNumeral(g)) return [`Trace the number ${said}.`, 'en']
  return c.lang === 'fil'
    ? [`Isulat ang ${isCapital(g) ? 'malaking' : 'maliit na'} titik ${said}.`, 'fil']
    : [`Trace the ${isCapital(g) ? 'capital' : 'small'} letter ${said}.`, 'en']
}

/** The instruction once a child has skipped tracing and picks the form from the choices instead. */
export function pickAsk(g: string, c: TraceContent): [string, Lang] {
  const said = c.names?.[g.toLowerCase()] ?? g
  if (isNumeral(g)) return [`Find the number ${said}.`, 'en']
  return c.lang === 'fil'
    ? [`Hanapin ang ${isCapital(g) ? 'malaking' : 'maliit na'} titik ${said}.`, 'fil']
    : [`Find the ${isCapital(g) ? 'capital' : 'small'} letter ${said}.`, 'en']
}

/** Instructions and tips the tracing lessons say, in each language. */
export const TRACE_TIPS: Record<Lang, { learn: string; watch: string; start: string; stay: string; more: string }> = {
  en: {
    learn: 'Tap a letter or number to watch how it is written.',
    watch: 'Watch, then trace it with your finger.',
    start: 'Start at the green dot, and follow the arrows.',
    stay: 'Stay on the path. Try again!',
    more: 'Keep going. Trace all of it.',
  },
  fil: {
    learn: 'Pindutin ang titik o bilang para makita kung paano ito isulat.',
    watch: 'Panoorin, saka bakasin gamit ang daliri.',
    start: 'Magsimula sa berdeng tuldok, at sundan ang mga palaso.',
    stay: 'Manatili sa daan. Subukan ulit!',
    more: 'Ituloy pa. Bakasin ang buo.',
  },
}

/** Numerals are said in English in the math lessons, so their tips are too. */
export const tipLang = (c: TraceContent): Lang => (c.glyphs.every(isNumeral) ? 'en' : c.lang)

/** Every phrase a tracing unit says: what its pack's `say` must hold. */
export function tracePhrases(c: TraceContent): Record<Lang, string[]> {
  const out: Record<Lang, string[]> = { en: [], fil: [] }
  const add = ([t, l]: [string, Lang]) => { if (!out[l].includes(t)) out[l].push(t) }
  const tips = TRACE_TIPS[tipLang(c)]
  for (const t of Object.values(tips)) add([t, tipLang(c)])
  for (const g of traceForms(c)) { add(traceAsk(g, c)); add(pickAsk(g, c)) }
  return out
}

/** A spelling unit: words from the phonics units named in `from`, so spelling matches what was taught. */
export interface SpellContent { lang: Lang; from: string[]; words: string[]; say?: Record<Lang, string[]> }

export const SPELL_TIPS: Record<Lang, { ask: string; learn: string }> = {
  en: { ask: 'Listen, then spell the word.', learn: 'Look at the word. Say each sound. Cover it, then write it.' },
  fil: { ask: 'Pakinggan, saka baybayin ang salita.', learn: 'Tingnan ang salita. Sabihin ang bawat tunog. Takpan, saka isulat.' },
}

/** Every phrase a spelling unit says. */
export function spellPhrases(c: SpellContent): Record<Lang, string[]> {
  const out: Record<Lang, string[]> = { en: [], fil: [] }
  out[c.lang].push(SPELL_TIPS[c.lang].ask, SPELL_TIPS[c.lang].learn, ...c.words)
  // The Learn step's praise.
  if (!out.fil.includes('Tama!')) out.fil.push('Tama!')
  return out
}

/** The words of a phonics unit's content, whatever its shape: plain words, picture words, or words split into sounds (sh.i.p). */
export function unitWords(content: any): string[] {
  const one = (w: any): string | null => (typeof w === 'string' ? w : typeof w?.w === 'string' ? w.w : null)
  const raw: any[] = Array.isArray(content?.words) ? content.words : Array.isArray(content?.groups) ? content.groups.flatMap((g: any) => g.words ?? []) : []
  return raw.map(one).filter((w): w is string => !!w).map(w => w.replace(/[.·]/g, ''))
}
