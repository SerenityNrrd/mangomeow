// Listening to a child's spoken answer with the speech recognition built into the phone's browser (free).
//
// Rules this file keeps, so that voice helps and never hurts:
// - It is off until a grown-up turns it on (the phone's speech service, Google's or Apple's, may get the sound).
// - MangoMeow never records, keeps or uploads sound. It only gets the words back and forgets them after checking.
// - A child is never marked wrong because the phone misheard. A clear right answer counts; anything else is
//   offered back ("I heard 9. Is that your answer?") or dropped, and tapping or typing always works.
// - Many children speak English or Filipino as a second or third language, so matching is forgiving:
//   number words in English, Filipino and the Spanish-style counting used every day, and near misses for accents.
import type { Lang } from './voice'

const KEY = 'mm.voice'
export interface VoicePrefs { on: boolean; lang: Lang }

export function voicePrefs(): VoicePrefs {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return { on: p.on === true, lang: p.lang === 'fil' ? 'fil' : 'en' }
  } catch { return { on: false, lang: 'en' } }
}
export function setVoicePrefs(p: Partial<VoicePrefs>) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...voicePrefs(), ...p })) } catch { /* private mode: stays off */ }
}

const Rec = (): any => (typeof window === 'undefined' ? undefined : (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition)
/** This browser can listen at all (Chrome on Android, Safari on iPhone and iPad; not Firefox). */
export const canHear = () => import.meta.env.MODE !== 'classroom' && import.meta.env.MODE !== 'family' && !!Rec()
/** A grown-up has turned voice on, and this browser can listen. */
export const voiceOn = () => canHear() && voicePrefs().on

export type Problem = 'silence' | 'denied' | 'offline' | 'language' | 'failed'
/** What the phone heard: its best guesses, most likely first. */
export interface Heard { said: string[]; problem?: Problem }

// Philippine English first; phones without it fall back to general English.
const TAGS: Record<Lang, string[]> = { en: ['en-PH', 'en-US'], fil: ['fil-PH'] }

// Languages this phone can recognize on the device itself (no upload, works offline). Checked ahead of time
// because listening must start in the same instant as the tap. We never start a language download: data is dear.
const local: Record<string, boolean> = {}
export function warm(lang: Lang) {
  const R = Rec()
  if (!R?.available) return
  for (const tag of TAGS[lang]) {
    if (tag in local) continue
    local[tag] = false
    try { R.available({ langs: [tag], processLocally: true }).then((r: string) => { local[tag] = r === 'available' }).catch(() => {}) } catch { /* older browser */ }
  }
}

const MAX_MS = 9000

/** Listens once, for a few seconds. Call from a tap. Returns a function that stops listening without an answer. */
export function listen(lang: Lang, done: (h: Heard) => void): () => void {
  const R = Rec()
  let over = false
  let rec: any
  const end = () => { over = true; clearTimeout(timer); try { rec?.abort() } catch { /* already stopped */ } }
  const finish = (h: Heard) => { if (over) return; end(); done(h) }
  const timer = setTimeout(() => finish({ said: [], problem: 'silence' }), MAX_MS)
  const start = (tags: string[]) => {
    const tag = tags[0]
    if (!local[tag] && !navigator.onLine) return finish({ said: [], problem: 'offline' })
    rec = new R()
    rec.lang = tag
    rec.maxAlternatives = 5
    rec.interimResults = false
    rec.continuous = false
    if (local[tag]) rec.processLocally = true
    rec.onresult = (e: any) => {
      const last = e.results[e.results.length - 1]
      finish({ said: Array.from(last as ArrayLike<{ transcript: string }>).map(a => a.transcript).filter(Boolean) })
    }
    rec.onerror = (e: any) => {
      const code: string = e.error
      if (code === 'language-not-supported' && tags.length > 1) { rec.onend = null; try { rec.abort() } catch { /* fine */ } return start(tags.slice(1)) }
      finish({
        said: [],
        problem: code === 'not-allowed' || code === 'service-not-allowed' ? 'denied'
          : code === 'network' ? 'offline'
            : code === 'language-not-supported' ? 'language'
              : code === 'no-speech' || code === 'aborted' ? 'silence' : 'failed',
      })
    }
    rec.onend = () => finish({ said: [], problem: 'silence' })
    try { rec.start() } catch { finish({ said: [], problem: 'failed' }) }
  }
  if (!R) finish({ said: [], problem: 'failed' })
  else start(TAGS[lang])
  return end
}

/** What to tell the child when listening did not work. Never blames the child. `instead` says what they can do now. */
export function problemText(p: Problem, lang: Lang, instead = 'Tap or type your answer.'): string {
  switch (p) {
    case 'silence': return 'I did not hear anything. Tap the microphone, then speak.'
    case 'denied': return `The microphone is turned off for this site. A grown-up can turn it on. ${instead}`
    case 'offline': return `Listening needs a signal on this phone. ${instead}`
    case 'language': return `This phone cannot listen in ${lang === 'fil' ? 'Filipino' : 'English'} yet. ${instead}`
    default: return `Listening did not work this time. ${instead}`
  }
}

// ---- Matching what was heard ----

const clean = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim()

const NUM: Record<string, number> = {}
const numbers = (words: string[], from = 0) => words.forEach((w, i) => { for (const v of w.split('|')) NUM[v] = from + i })
numbers(['zero|oh', 'one|won|wan', 'two|to|too|tu', 'three|tree|free|tri', 'four|for|fore|por|pour', 'five|fayb|payb', 'six|sick|seeks|siks', 'seven|seben', 'eight|ate|eyt', 'nine|nayn', 'ten|tin',
  'eleven|eleben', 'twelve|twelb', 'thirteen|terteen', 'fourteen|porteen', 'fifteen|pipteen', 'sixteen', 'seventeen|sebenteen', 'eighteen', 'nineteen', 'twenty|twenti'])
// Filipino, written with and without the hyphen or space.
numbers(['sero', 'isa', 'dalawa', 'tatlo', 'apat', 'lima', 'anim', 'pito', 'walo', 'siyam|syam', 'sampu|sampo',
  'labingisa', 'labindalawa', 'labintatlo', 'labingapat', 'labinlima', 'labinganim', 'labimpito', 'labingwalo', 'labinsiyam', 'dalawampu|dalawampo'])
// Spanish-style counting, used every day for money, time and age.
numbers(['uno', 'dos', 'tres', 'kuwatro|kwatro|cuatro', 'singko|sinko|cinco', 'sais|seis', 'siyete|syete|siete', 'otso|ocho', 'nuwebe|nwebe|nueve', 'diyes|dyes|diez',
  'onse|once', 'dose|doce', 'trese|trece', 'katorse|catorce', 'kinse|quince', 'disisais', 'disisiyete|disisyete', 'disiotso', 'disinuwebe|disinwebe', 'beinte|bente|veinte'], 1)

// Tens, and the words that multiply: English, Filipino and Spanish-style.
const TENS: Record<string, number> = {}
;[['twenty|twenti', 'dalawampu|dalawampo', 'beinte|bente|veinte'], ['thirty|terty', 'tatlumpu|tatlumpo', 'treinta|trenta'], ['forty|fourty|porty', 'apatnapu|apatnapo', 'kuwarenta|kwarenta|cuarenta'],
  ['fifty|pifty', 'limampu|limampo', 'singkuwenta|singkwenta|cincuenta'], ['sixty', 'animnapu|animnapo', 'sesenta'], ['seventy|sebenty', 'pitumpu|pitumpo', 'setenta'],
  ['eighty', 'walumpu|walumpo', 'otsenta|ochenta'], ['ninety|nayninty', 'siyamnapu|siyamnapo|syamnapu', 'nobenta|nubenta|noventa']]
  .forEach((names, i) => { for (const n of names) for (const v of n.split('|')) TENS[v] = (i + 2) * 10 })
const HUNDRED = new Set(['hundred', 'daan', 'raan', 'siyentos', 'syentos'])
const THOUSAND = new Set(['thousand', 'libo', 'mil'])
const JOIN = new Set(['and', 'at', 't', 'na', 'y', 'ka'])

/** One word's value and kind, or null. Filipino linked forms count too: tatlong, limang, isang, apat na. */
function word(w: string): { v: number; kind: 'unit' | 'teen' | 'tens' | 'hundred' | 'thousand' } | null {
  if (HUNDRED.has(w)) return { v: 100, kind: 'hundred' }
  if (THOUSAND.has(w)) return { v: 1000, kind: 'thousand' }
  if (w === 'sandaan' || w === 'isandaan') return { v: 100, kind: 'unit' } // a whole 100 on its own
  if (w === 'sanlibo' || w === 'isanlibo') return { v: 1000, kind: 'unit' }
  if (w in TENS) return { v: TENS[w], kind: 'tens' }
  const base = w in NUM ? w : w.endsWith('ng') && w.slice(0, -2) in NUM ? w.slice(0, -2) : null
  if (base === null) return null
  const v = NUM[base]
  return { v, kind: v < 10 ? 'unit' : v < 20 ? 'teen' : 'tens' }
}

/**
 * The number in a spoken phrase, or null. The last one wins: a child who says "five plus three is eight" means 8.
 * Understands digits ("4,352"), English ("four thousand three hundred fifty-two"), Filipino ("tatlong daan limampu't dalawa")
 * and Spanish-style counting. Two small numbers in a row ("five three") are two numbers, not eight.
 */
export function numberIn(phrase: string): number | null {
  const raw = clean(phrase.replace(/(\d),(?=\d{3}\b)/g, '$1')).replace(/-/g, ' ').split(' ').filter(Boolean)
  // Two-word Filipino teens ("labing isa") become one word.
  const t: string[] = []
  for (let i = 0; i < raw.length; i++) { const two = raw[i] + (raw[i + 1] ?? ''); if (raw[i + 1] && two in NUM && !(raw[i] in NUM)) { t.push(two); i++ } else t.push(raw[i]) }
  let found: number | null = null
  let total = 0, cur = 0, last: string | null = null, any = false
  const flush = () => { if (any) found = total + cur; total = 0; cur = 0; last = null; any = false }
  for (const w of t) {
    if (/^\d+$/.test(w)) { flush(); found = Number(w); continue }
    if (any && JOIN.has(w)) continue
    const x = word(w)
    if (!x) { flush(); continue }
    if (x.kind === 'hundred') { if (last === 'hundred' || last === 'thousand' && !cur) { flush(); continue } cur = (cur || 1) * 100; last = 'hundred'; any = true; continue }
    if (x.kind === 'thousand') { if (last === 'thousand') { flush(); continue } total += (cur || 1) * 1000; cur = 0; last = 'thousand'; any = true; continue }
    // A small number may follow tens, hundred or thousand; otherwise it starts a new number.
    const fits = !any || (x.kind === 'unit' && (last === 'tens' || last === 'hundred' || last === 'thousand')) || ((x.kind === 'teen' || x.kind === 'tens') && (last === 'hundred' || last === 'thousand'))
    if (!fits) flush()
    cur += x.v; last = x.kind; any = true
  }
  flush()
  return found
}

export type Match = { kind: 'right' } | { kind: 'other'; value: string | number } | { kind: 'none'; heard: string }

/** A spoken number answer. Right if any of the phone's guesses is the answer; otherwise its best guess is offered back. */
export function matchNumber(said: string[], answer: number): Match {
  const nums = said.map(numberIn)
  if (nums.includes(answer)) return { kind: 'right' }
  const first = nums.find(n => n !== null)
  return first != null ? { kind: 'other', value: first } : { kind: 'none', heard: said[0] ?? '' }
}

// Little words that phones often write another way.
const SOUNDS_LIKE: Record<string, string[]> = {
  i: ['eye', 'ay', 'aye', 'hi'], a: ['ay', 'eh', 'uh', 'ah'], to: ['two', 'too', '2', 'tu'], the: ['da', 'duh', 'de', 'thee', 'dee'],
  see: ['sea', 'c', 'si'], we: ['wee', 'wi'], you: ['u', 'yu'], in: ['inn', 'een'], is: ['ease', 'iz', 'ees', 'his'], it: ['eat', 'et', 'hit'],
  my: ['mai', 'may', 'mine'], and: ['end', 'an', 'ant', 'hand'],
}

/** One letter added, dropped or changed: close enough for an accent, on words of three letters or more. */
function near(a: string, b: string): boolean {
  if (a === b) return true
  if (b.length < 3 || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  const [x, y] = [a.slice(i), b.slice(i)]
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1)
}

/**
 * A word read aloud. `others` are the other words being taught: hearing one of those exactly is not a near miss,
 * it is a different word ("pig" for "pin"), so it is offered back instead of counted.
 */
export function matchWord(said: string[], target: string, others: string[]): Match {
  const t = clean(target)
  // Each guess as its words, plus the whole guess run together ("ga tas" for "gatas").
  const heard = said.map(clean).flatMap(p => [...p.split(' '), p.replace(/ /g, '')])
  if (heard.includes(t) || SOUNDS_LIKE[t]?.some(w => heard.includes(w))) return { kind: 'right' }
  const other = others.map(clean).find(o => o !== t && heard.includes(o))
  if (other) return { kind: 'other', value: other }
  if (heard.some(w => near(w, t))) return { kind: 'right' }
  return { kind: 'none', heard: said[0] ?? '' }
}
