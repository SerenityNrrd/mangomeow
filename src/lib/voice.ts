// What the app says aloud, and where each recorded clip lives. Shared by the app (speak.ts)
// and the clip generator (scripts/voices.ts), so every word the app can say has a matching file name.

export type Lang = 'en' | 'fil'

// Keep signed classroom paths stable. Web caches need a new key when a clip
// is re-recorded at the same path. Continuous letter stories have separate files.
export const voiceRevision = 'shady-1'
export const recordingUrl = (url: string) =>
  /^\/packs\/media\/(en|fil)\//.test(url) ? url + '?v=' + voiceRevision : url

/** Clips sit with the packs, so they download with a week's lessons and play offline. */
export const clipUrl = (text: string, lang: Lang) =>
  `/packs/media/${lang}/${text.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x'}.mp3`

// How each letter is shown (sound slashes) and how its sound is said aloud.
export const SOUND: Record<string, [string, string]> = {
  a: ['/a/', 'aah'], i: ['/i/', 'ih'], b: ['/b/', 'buh'], c: ['/k/', 'kuh'], d: ['/d/', 'duh'], f: ['/f/', 'fff'],
  g: ['/g/', 'guh'], h: ['/h/', 'huh'], j: ['/j/', 'juh'], k: ['/k/', 'kuh'], l: ['/l/', 'lll'], m: ['/m/', 'mmm'],
  n: ['/n/', 'nnn'], p: ['/p/', 'puh'], r: ['/r/', 'rrr'], s: ['/s/', 'sss'], t: ['/t/', 'tuh'], v: ['/v/', 'vvv'],
  w: ['/w/', 'wuh'], z: ['/z/', 'zzz'],
}

const VOWEL = /^[aeiou]$/
/** Filipino syllables (pantig): a consonant joins the vowel after it, "ng" counts as one sound, and a cluster at the start stays together. gatas → ga·tas, mais → ma·is, plato → pla·to, tsinelas → tsi·ne·las. */
export function pantig(word: string): string[] {
  const units = word.match(/ng|./g) ?? []
  const out: string[] = []
  units.forEach((u, i) => {
    const consonantVowel = !VOWEL.test(u) && VOWEL.test(units[i + 1] ?? '')
    const vowelAfterVowel = VOWEL.test(u) && VOWEL.test(units[i - 1] ?? '')
    // Until the first vowel, everything belongs to the first syllable (kambal-katinig: pr, bl, ts).
    const startCluster = out.length === 1 && !/[aeiou]/.test(out[0])
    if (i === 0 || ((consonantVowel || vowelAfterVowel) && !startCluster)) out.push(u)
    else out[out.length - 1] += u
  })
  return out
}

/** Pictures sit with the packs too: small SVG files in media/pics, named like 'read/aso' or 'math/star'. */
export const picUrl = (name: string) => `/packs/media/pics/${name}.svg`

/** What every young learner's lesson says back: praise and "try again". */
export const YOUNG_PHRASES: Record<Lang, string[]> = { fil: ['Tama!', 'Magaling!', 'Subukan ulit.'], en: ['Good job!', 'Try again.'] }

/** Numbers the math lessons count and answer with. */
export const NUMBERS = Array.from({ length: 21 }, (_, i) => String(i))

/** What the clip maker needs to know about a skill. */
export interface SkillInfo { lesson: string | null | undefined; stage?: string }

/**
 * Every phrase one pack's lessons can say, by language. Lessons list what they say in `say: { en: [...], fil: [...] }`;
 * the older Grade 1 lessons are worked out from their words and numbers.
 */
export function packPhrases(lessons: Record<string, any>, skills: Record<string, SkillInfo>): Record<Lang, Set<string>> {
  const out: Record<Lang, Set<string>> = { en: new Set(), fil: new Set() }
  for (const [skill, lesson] of Object.entries(lessons)) {
    const kind = skills[skill]?.lesson
    for (const lang of ['en', 'fil'] as const) for (const t of (lesson.say?.[lang] ?? []) as string[]) out[lang].add(t)
    const stage = skills[skill]?.stage
    if (stage === 'prek1' || stage === 'prek2' || stage === 'k') for (const lang of ['en', 'fil'] as const) for (const t of YOUNG_PHRASES[lang]) out[lang].add(t)
    if (kind === 'phonics') {
      for (const w of lesson.words as string[]) { out.en.add(w); for (const ch of w) if (SOUND[ch]) out.en.add(SOUND[ch][1]) }
    } else if (kind === 'listen') {
      const lang: Lang = lesson.lang === 'fil' ? 'fil' : 'en'
      for (const w of lesson.words as string[]) { out[lang].add(w); if (lang === 'fil') for (const p of pantig(w)) out.fil.add(p) }
    } else if (kind === 'bar-add' || kind === 'bar-sub' || kind === 'bond' || kind === 'make-ten') {
      for (const n of NUMBERS) out.en.add(n)
      out.en.add('and')
    }
  }
  return out
}

/** Every picture one pack's lessons show (each lesson lists them in `pics`), as URLs. */
export function packPics(lessons: Record<string, any>): Set<string> {
  const out = new Set<string>()
  for (const lesson of Object.values(lessons)) for (const name of (lesson.pics ?? []) as string[]) out.add(picUrl(name))
  return out
}
