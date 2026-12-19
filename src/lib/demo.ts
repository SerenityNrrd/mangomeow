// The three homepage demos also work before a learner downloads a weekly pack.
import { clipUrl, type Lang } from './voice.js'
import { pickAsk, traceAsk, TRACE_TIPS } from './writing.js'

export const letters = ['M', 'A', 'S']
export const countQuestion = { en: 'How many mangoes?', fil: 'Ilan ang mangga?' }
export const spellingWords = { en: ['cat', 'map', 'pin'], fil: ['bata', 'aso', 'lapis'] }

export function tracePrompt(g: string, lang: Lang, pick = false) {
  const content = { lang, glyphs: letters }
  if (pick) return pickAsk(g, content)[0]
  return lang === 'en' ? `Let's trace the capital letter ${g}!` : traceAsk(g, content)[0]
}

export function demoPhrases(lang: Lang) {
  const { start, stay, more } = TRACE_TIPS[lang]
  return [
    countQuestion[lang], ...spellingWords[lang], start, stay, more,
    ...letters.flatMap(g => [tracePrompt(g, lang), tracePrompt(g, lang, true)]),
    ...(lang === 'en' ? ['1', '2', '3', '4', '5', 'Good job!', 'Try again.'] : ['Tama!', 'Subukan ulit.']),
  ]
}

export function demoClips() {
  return (['en', 'fil'] as const).flatMap(lang => demoPhrases(lang).map(text => clipUrl(text, lang)))
}
