import { helperFor, type HelperId } from './helpers.js'
import type { Lang } from './voice.js'

export const helperLines = ['intro', 'cheer', 'encourage'] as const
export type HelperLine = typeof helperLines[number]
type Script = Record<Lang, Record<HelperLine, string>>

// Each cat keeps the same fal voice in both languages. These lines also supply
// the transcripts for the picker and the audio library.
export const helperVoices = {
  round: {
    voice: 'Zephyr',
    en: { intro: "Hi, I'm Haley! Let's learn together.", cheer: 'You got it!', encourage: "Take your time. Let's try again." },
    fil: { intro: 'Kumusta! Ako si Haley. Sabay tayong matuto!', cheer: 'Tama! Ang galing!', encourage: 'Dahan-dahan lang. Subukan natin ulit.' },
  },
  playful: {
    voice: 'Puck',
    en: { intro: "Hey, I'm Z! Ready for a challenge?", cheer: 'Yes! You nailed it!', encourage: "Good try! Let's look again." },
    fil: { intro: 'Ako si Z! Handa ka na ba sa hamon?', cheer: 'Ayos! Tama ka!', encourage: 'Kaya mo ’yan! Tingnan natin ulit.' },
  },
  typing: {
    voice: 'Leda',
    en: { intro: "I'm Zora! Let's play and learn.", cheer: 'Great job, teammate!', encourage: "We've got this. Try again!" },
    fil: { intro: 'Ako si Zora! Laro tayo habang natututo.', cheer: 'Ang galing mo, kakampi!', encourage: 'Kaya natin ’to. Subukan ulit!' },
  },
  badminton: {
    voice: 'Achird',
    en: { intro: "Hi, I'm Teo! Let's team up.", cheer: 'You scored! Nice work!', encourage: 'Take a breath. Give it another try.' },
    fil: { intro: 'Kumusta! Ako si Teo. Magkakampi tayo!', cheer: 'Puntos para sa ’yo!', encourage: 'Hinga muna. Subukan natin ulit.' },
  },
  tiny: {
    voice: 'Laomedeia',
    en: { intro: "I'm Pip! Ready? It's showtime!", cheer: 'Bravo! You did it!', encourage: "One more time. I'm cheering for you!" },
    fil: { intro: 'Ako si Pip! Handa ka na? Simula na ng palabas!', cheer: 'Bravo! Nagawa mo!', encourage: 'Isa pa! Suportado kita!' },
  },
  lab: {
    voice: 'Charon',
    en: { intro: "Hi, I'm Myles. Let's explore!", cheer: 'Exactly right!', encourage: "Let's take another look together." },
    fil: { intro: 'Ako si Myles. Magtuklas tayo!', cheer: 'Tumpak!', encourage: 'Sabay nating tingnan ulit.' },
  },
  guide: {
    voice: 'Aoede',
    en: { intro: "Hi, I'm Yen, your tour guide! Let's explore!", cheer: 'You found it! Great job!', encourage: "Let's look again. You've got this!" },
    fil: { intro: 'Ako si Yen, ang gabay mo. Tara, mamasyal tayo!', cheer: 'Nahanap mo! Ang galing!', encourage: 'Tingnan natin ulit. Kaya mo ’yan!' },
  },
} satisfies Record<HelperId, Script & { voice: string }>

// Small local files shipped with the app, including its offline classroom build.
export function helperClip(id: HelperId, lang: Lang, line: HelperLine) {
  return {
    lang, text: helperVoices[id][lang][line],
    url: '/audio/helpers/' + lang + '/' + helperFor(id).name.toLowerCase() + '-' + line + '.mp3',
  }
}

export type HelperClip = ReturnType<typeof helperClip>
