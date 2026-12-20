// One continuous fal recording per story. Keep the caption breaks and the
// flight choreography together so the offline, silent and voiced editions agree.
import { helperFor, type HelperId } from './helpers.js'
import type { Lang } from './voice.js'
import { storyTimes } from './storyTimes.js'

type Motion = 'bounce' | 'float' | 'flutter' | 'peek' | 'sway' | 'spin' | 'rain' | 'twinkle' | 'wave' | 'hug'
type Script = [word: string, motion: Motion, opening: string, sound: string]
type Phase = 'look' | 'letter' | 'sound' | 'upper' | 'lower'
type Host = 'mango' | HelperId
// Each letter keeps the same guide and voice across languages and editions.
const hosts: Record<string, Host> = {
  A: 'mango', B: 'badminton', C: 'round', D: 'guide', E: 'playful',
  F: 'lab', G: 'tiny', H: 'typing', I: 'round', J: 'badminton',
  K: 'guide', L: 'typing', M: 'mango', N: 'tiny', O: 'lab',
  P: 'playful', Q: 'typing', R: 'guide', S: 'round', T: 'badminton',
  U: 'lab', V: 'tiny', W: 'playful', X: 'lab', Y: 'guide',
  Z: 'typing', Ñ: 'round', Ng: 'playful',
}
export interface Cue { id: Phase; text: string; start: number; seconds: number }
export interface Story {
  letter: string
  lang: Lang
  host: Host
  name: string
  word: string
  motion: Motion
  title: string
  url: string
  cues: Cue[]
  duration: number
}

const english: Record<string, Script> = {
  A: ['apple', 'bounce', 'An apple rolled right past my paws!', 'ă'],
  B: ['ball', 'bounce', 'Boing! Jack found a bouncy ball.', 'b'],
  C: ['cat', 'peek', 'Who has whiskers and says meow? A cat like me!', 'k'],
  D: ['duck', 'sway', 'A little duck waddles past Jack. Quack!', 'd'],
  E: ['egg', 'peek', 'Tap, tap! Something is hatching from an egg!', 'ĕ'],
  F: ['fish', 'wave', 'A silver fish swishes under the bridge.', 'f'],
  G: ['goat', 'bounce', 'A little goat peeks over the gate.', 'g'],
  H: ['hand', 'wave', 'Jack waves a wing. I wave a hand!', 'h'],
  I: ['insect', 'flutter', 'An insect landed on my nose. It tickles!', 'ĭ'],
  J: ['jump', 'bounce', 'Ready, Jack? One little jump!', 'j'],
  K: ['kite', 'float', 'A kite is dancing in the breeze!', 'k'],
  L: ['leaf', 'float', 'A leaf twirls down and lands on my ear.', 'l'],
  M: ['Mango', 'flutter', 'Hi, I’m Mango! Here comes Jack, my bird friend!', 'm'],
  N: ['nose', 'peek', 'Where did that feather land? On my nose!', 'n'],
  O: ['octopus', 'peek', 'Eight arms wiggle under the waves. An octopus!', 'ŏ'],
  P: ['paws', 'bounce', 'Pitter patter! Can you hear my paws?', 'p'],
  Q: ['quiet', 'hug', 'Shh! Jack is taking a quiet nap.', 'kw'],
  R: ['rain', 'rain', 'Raindrops are drumming on the roof!', 'r'],
  S: ['sun', 'twinkle', 'The sun peeks out. Hello, sunshine!', 's'],
  T: ['tree', 'sway', 'Jack found a nest in a tall tree.', 't'],
  U: ['umbrella', 'rain', 'Pop! My umbrella is open just in time.', 'ŭ'],
  V: ['violin', 'sway', 'A tiny violin! Who can play it?', 'v'],
  W: ['wave', 'wave', 'A wave lifts our little boat up and down.', 'w'],
  X: ['fox', 'peek', 'A fox is hiding. Look at the end of fox!', 'ks'],
  Y: ['yawn', 'hug', 'Jack gave a big, sleepy yawn.', 'y'],
  Z: ['zigzag', 'flutter', 'Zip! Jack flies in a zigzag.', 'z'],
}

const filipino: Record<string, Script> = {
  A: ['araw', 'twinkle', 'Sumikat na ang araw. Magandang umaga!', 'a'],
  B: ['bola', 'bounce', 'Tumalon ang bola sa tabi ni Jack!', 'b'],
  C: ['Cebu', 'wave', 'Sakay na, Jack! Papunta sa Cebu ang bangka.', 's'],
  D: ['dahon', 'float', 'May dahon sa ulo ko. Nahulog na!', 'd'],
  E: ['eroplano', 'flutter', 'May eroplano sa ulap. Habol, Jack!', 'e'],
  F: ['Filipino', 'wave', 'Kumusta! Nag-uusap tayo sa wikang Filipino.', 'f'],
  G: ['gabi', 'twinkle', 'Gabi na. Kumikislap ang mga bituin!', 'g'],
  H: ['hangin', 'sway', 'Humihip ang hangin. Gumalaw ang mga puno!', 'h'],
  I: ['isda', 'wave', 'May maliit na isda sa ilalim ng tulay!', 'i'],
  J: ['jeep', 'bounce', 'Bip, bip! Nandito na ang jeep.', 'dy'],
  K: ['kamay', 'wave', 'May pakpak si Jack. Ikaw ay may kamay!', 'k'],
  L: ['lapis', 'float', 'Kunwari, lapis ang daliri natin!', 'l'],
  M: ['Mango', 'flutter', 'Ako si Mango! Heto na ang kaibigan kong ibon na si Jack!', 'm'],
  N: ['niyog', 'sway', 'May tatlong niyog sa puno. Isa, dalawa, tatlo!', 'n'],
  Ñ: ['Niño', 'wave', 'Kumaway ang kaibigan nating si Niño!', 'ny'],
  Ng: ['ngiti', 'peek', 'Ang lapad ng ngiti ni Jack!', 'ng'],
  O: ['orasan', 'spin', 'Tik, tak! Umiikot ang kamay ng orasan.', 'o'],
  P: ['pusa', 'peek', 'Miyaw! Tingnan mo ang pusang si Mango.', 'p'],
  Q: ['Quezon', 'wave', 'Kaway tayo sa mga kaibigan natin sa Quezon!', 'k'],
  R: ['rosas', 'float', 'May rosas sa hardin. Ang bango!', 'r'],
  S: ['saging', 'sway', 'Tingnan mo ang kurba ng saging!', 's'],
  T: ['tala', 'twinkle', 'May tala sa langit. Ang liwanag!', 't'],
  U: ['ulan', 'rain', 'Patak, patak. Narito na ang ulan!', 'u'],
  V: ['Vigan', 'bounce', 'Klip, klop! May kalesa sa Vigan.', 'v'],
  W: ['watawat', 'sway', 'Kumakaway sa hangin ang watawat!', 'w'],
  X: ['X-ray', 'peek', 'Sa X-ray, kita ang mga buto sa kamay!', 'ks'],
  Y: ['yakap', 'hug', 'Isang mahigpit na yakap mula kay Jack!', 'y'],
  Z: ['Zamboanga', 'float', 'Makulay ang layag ng mga bangka sa Zamboanga!', 'z'],
}

export const alphabet = { en: Object.keys(english), fil: Object.keys(filipino) }
export function letterKey(letter: string) {
  return letter === 'Ñ' ? 'enye' : letter.toLowerCase()
}

export function storyFor(lang: Lang, letter: string): Story {
  const fil = lang === 'fil'
  const [word, motion, opening, sound] = (fil ? filipino : english)[letter]
  const host = hosts[letter]
  const name = host === 'mango' ? 'Mango' : helperFor(host).name
  const key = lang + '-' + letterKey(letter)
  const times = storyTimes[key]
  const lower = letter.toLowerCase()
  const title = fil
    ? letter === 'Ñ' ? 'May titik Ñ sa pangalang Niño.'
      : letter === 'M' ? 'M para kay Mango!' : `Titik ${letter} para sa ${word}!`
    : letter === 'X' ? 'Fox ends with X!' : `${letter} is for ${word}!`
  const lines: [Phase, string][] = [
    ['look', opening],
    ['letter', title],
    ['sound', `/${sound}/, /${sound}/, ${word}!`],
    ['upper', fil ? `Sabay nating iguhit sa hangin ang malaking ${letter}.` : `Trace the big ${letter} with me in the air.`],
    ['lower', fil ? `Ngayon, iguhit ang maliit na ${lower} sa hangin.` : `Now trace the little ${lower} in the air.`],
  ]
  const cues = lines.map(([id, text], i) => ({
    id, text, start: times[i], seconds: times[i + 1] - times[i],
  }))
  return {
    lang, letter, host, name, word, motion, cues, title,
    // Separate from earlier offline downloads with different cue timings.
    url: `/packs/media/stories/${key}-v3.mp3`,
    duration: times[times.length - 1],
  }
}
