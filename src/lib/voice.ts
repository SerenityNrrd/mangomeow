// What the app says aloud, and where each recorded clip lives. Shared by the app (speak.ts)
// and the clip generator (scripts/voices.ts), so every word the app can say has a matching file name.

export type Lang = 'en' | 'fil'

/** Neural voices used to record the clips (Microsoft Edge text-to-speech): Philippine English and Filipino. */
export const VOICES: Record<Lang, string> = { en: 'en-PH-RosaNeural', fil: 'fil-PH-BlessicaNeural' }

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
/** Filipino syllables (pantig): a consonant joins the vowel after it, "ng" counts as one sound. gatas → ga·tas, mais → ma·is. */
export function pantig(word: string): string[] {
  const units = word.match(/ng|./g) ?? []
  const out: string[] = []
  units.forEach((u, i) => {
    const consonantVowel = !VOWEL.test(u) && VOWEL.test(units[i + 1] ?? '')
    const vowelAfterVowel = VOWEL.test(u) && VOWEL.test(units[i - 1] ?? '')
    if (i === 0 || consonantVowel || vowelAfterVowel) out.push(u)
    else out[out.length - 1] += u
  })
  return out
}

/** Numbers the math lessons count and answer with. */
export const NUMBERS = Array.from({ length: 21 }, (_, i) => String(i))

/** Every phrase one pack's lessons can say, by language. */
export function packPhrases(lessons: Record<string, any>, kinds: Record<string, string | null | undefined>): Record<Lang, Set<string>> {
  const out: Record<Lang, Set<string>> = { en: new Set(), fil: new Set() }
  for (const [skill, lesson] of Object.entries(lessons)) {
    const kind = kinds[skill]
    if (kind === 'phonics') {
      for (const w of lesson.words as string[]) { out.en.add(w); for (const ch of w) if (SOUND[ch]) out.en.add(SOUND[ch][1]) }
    } else if (kind === 'listen') {
      const lang: Lang = lesson.lang === 'fil' ? 'fil' : 'en'
      for (const w of lesson.words as string[]) { out[lang].add(w); if (lang === 'fil') for (const p of pantig(w)) out.fil.add(p) }
    } else if (kind) {
      for (const n of NUMBERS) out.en.add(n)
      out.en.add('and')
    }
  }
  return out
}
