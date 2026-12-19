// Captions double as the script for the weekly voice pack. Timings (in seconds)
// leave room for both recordings and a moment to copy each movement.
import type { Lang } from './voice.js'

export const story = [
  { id: 'look', seconds: 3.4, en: 'Look! A golden mango!', fil: 'Tingnan mo! Isang gintong mangga!' },
  { id: 'letter', seconds: 2.5, en: 'M is for mango!', fil: 'Ang unang titik ng mangga ay M.' },
  { id: 'listen', seconds: 4, en: 'Close your lips and hum with me.', fil: 'Pagdikitin ang mga labi. Sabayan mo ako.' },
  { id: 'hum', seconds: 1.4, en: 'Mmmmm!', fil: 'Mmmmm!' },
  { id: 'word', seconds: 1.6, en: 'Mango!', fil: 'Mangga!' },
  { id: 'write', seconds: 2.7, en: 'Let’s write a capital M.', fil: 'Isulat natin ang malaking titik M.' },
  { id: 'down', seconds: 4, en: 'Start at the top. Go straight down.', fil: 'Magsimula sa itaas. Diretso pababa.' },
  { id: 'lift', seconds: 4, en: 'Lift your pencil. Go back to the top.', fil: 'Iangat ang lapis. Balik sa itaas.' },
  { id: 'slant', seconds: 2, en: 'Slant down to the middle.', fil: 'Pahilis pababa sa gitna.' },
  { id: 'up', seconds: 1.7, en: 'Slant back up.', fil: 'Pahilis pataas.' },
  { id: 'finish', seconds: 1.7, en: 'And straight down!', fil: 'At diretso pababa!' },
  { id: 'try', seconds: 4, en: 'Your turn! Trace the capital letter M.', fil: 'Ikaw naman! Bakasin ang malaking titik M.' },
] as const

export type Cue = typeof story[number]
export const duration = story.reduce((sum, cue) => sum + cue.seconds, 0)

// Blessica reads an isolated M as “D”. Spell out the letter name in the
// recording only. Both languages share Rosa's sustained closed-lip hum.
export function recording(cue: Cue, lang: Lang): [string, Lang] {
  if (cue.id === 'hum') return [cue.en, 'en']
  return [lang === 'fil' ? cue.fil.replace(/\bM\./, 'em.') : cue.en, lang]
}
