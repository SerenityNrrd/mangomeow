// One continuous fal recording per story. Keep the caption breaks and the
// flight choreography together so the offline, silent and voiced editions agree.
import type { Lang } from './voice.js'
import { storyTimes } from './storyTimes.js'

type Motion = 'bounce' | 'float' | 'flutter' | 'peek' | 'sway' | 'spin' | 'rain' | 'twinkle' | 'wave' | 'hug'
type Script = [word: string, motion: Motion, opening: string, strokes: string, activity: string]
type Phase = 'look' | 'letter' | 'listen' | 'hum' | 'word' | 'write' | 'down' | 'lift' | 'slant' | 'up' | 'finish' | 'try'
export interface Cue { id: Phase; text: string; start: number; seconds: number }
export interface Story {
  letter: string
  lang: Lang
  word: string
  motion: Motion
  title: string
  url: string
  cues: Cue[]
  duration: number
}

const english: Record<string, Script> = {
  A: ['apple', 'bounce', 'An apple rolled right past my paws!', 'Down one side, down the other. Across!', 'Can you draw a round apple in the air and add a little stem?'],
  B: ['ball', 'bounce', 'Boing! Mango found a bouncy ball.', 'Down, then back to the top for two bumps.', 'Can you bounce an invisible ball twice with one hand?'],
  C: ['cat', 'peek', 'Who has whiskers and says meow? A cat like me!', 'Start near the top. Curve around and stop.', 'Can you curl your hand into a C like a sleeping cat?'],
  D: ['duck', 'sway', 'A little duck waddles past Mango. Quack!', 'Straight down. Back up to draw a big curve.', 'Can you open and close your hand like a duck’s bill?'],
  E: ['egg', 'peek', 'Tap, tap! Something is hatching from an egg!', 'Down, then across at the top, middle and bottom.', 'Can you make an egg with your hands and peek out like a chick?'],
  F: ['fish', 'wave', 'A silver fish swishes under the bridge.', 'Go down. Across the top, then the middle.', 'Can you wiggle your hand like a fish swimming by?'],
  G: ['goat', 'bounce', 'A little goat peeks over the gate.', 'Curve around, up a bit, then in.', 'Can you hold up two fingers like little goat horns?'],
  H: ['hand', 'wave', 'Mango waves a wing. I wave a hand!', 'Two lines down. Join them in the middle.', 'Can you wave with just your littlest finger?'],
  I: ['insect', 'flutter', 'An insect landed on my nose. It tickles!', 'Go down. Across the top and the bottom.', 'Can you walk two fingers up your arm like a tiny insect?'],
  J: ['jump', 'bounce', 'Ready, Mango? One little jump!', 'Go down and curl to the left.', 'Can you make one finger jump over your thumb?'],
  K: ['kite', 'float', 'A kite is dancing in the breeze!', 'Go down. Slant in to the middle, then out.', 'Can you steer a pretend kite high, then low?'],
  L: ['leaf', 'float', 'A leaf twirls down and lands on my ear.', 'Straight down, then across.', 'Can you float your hand down like a falling leaf?'],
  M: ['Mango', 'flutter', 'Hi, I’m Shady! Here comes Mango, my bird friend!', 'Follow Mango’s star with your finger.', 'Can you trace the letter M in the air?'],
  N: ['nose', 'peek', 'Where did that feather land? On my nose!', 'Down. Back to the top. Slant down, then up.', 'Can you point to your nose, then point to mine?'],
  O: ['owl', 'peek', 'Who is wide awake tonight? An owl!', 'Go all the way around to where you began.', 'Can you make two round owl eyes with your fingers?'],
  P: ['paws', 'bounce', 'Pitter patter! Can you hear my paws?', 'Down. Back to the top for one small loop.', 'Can you pat your knees softly like kitten paws?'],
  Q: ['quiet', 'hug', 'Shh! Mango is taking a quiet nap.', 'Make a circle. Add a little slanted tail.', 'Can you listen for one quiet sound nearby?'],
  R: ['rain', 'rain', 'Raindrops are drumming on the roof!', 'Down, a loop at the top, then a slant.', 'Can you tap your fingertips like gentle rain?'],
  S: ['sun', 'twinkle', 'The sun peeks out. Hello, sunshine!', 'Curve one way, then bend back the other way.', 'Can you spread your fingers like rays of sunshine?'],
  T: ['tree', 'sway', 'Mango found a nest in a tall tree.', 'Go straight down. Draw a line across the top.', 'Can you stretch your fingers like branches in the breeze?'],
  U: ['umbrella', 'rain', 'Pop! My umbrella is open just in time.', 'Down, curve around the bottom and up.', 'Can you curve your hands into a little umbrella?'],
  V: ['violin', 'sway', 'Listen! Mango is playing a tiny violin.', 'Slant down to a point, then slant up.', 'Can you play a pretend violin with one finger for a bow?'],
  W: ['wave', 'wave', 'A wave lifts our little boat up and down.', 'Down, up, down, up!', 'Can you make a slow wave in the air with your hand?'],
  X: ['fox', 'peek', 'A fox is hiding. Look at the end of fox!', 'Slant down. Now cross it the other way.', 'Can you cross two fingers to make an X?'],
  Y: ['yawn', 'hug', 'Mango gave a big, sleepy yawn.', 'Two slants meet. Go straight down.', 'Can you pretend to yawn and cover it with your elbow?'],
  Z: ['zigzag', 'flutter', 'Zip! Mango flies in a zigzag.', 'Across, slant down, then across again.', 'Can you draw a tiny zigzag in the air, then a big one?'],
}

const filipino: Record<string, Script> = {
  A: ['araw', 'twinkle', 'Sumikat na ang araw. Magandang umaga!', 'Pahilis pababa sa magkabilang panig. Guhitan sa gitna.', 'Kaya mo bang iguhit sa hangin ang araw at ang mga sinag nito?'],
  B: ['bola', 'bounce', 'Tumalon ang bola sa tabi ni Mango!', 'Pababa. Balik sa itaas. Dalawang kurba.', 'Kunwari may bola ka. Masasalo mo ba ito gamit ang dalawang kamay?'],
  C: ['Cebu', 'wave', 'Sakay na, Mango! Papunta sa Cebu ang bangka.', 'Mula sa itaas, gumawa ng kurba pakaliwa.', 'Kaya mo bang pagdikitin ang mga palad at gawing bangkang umuugoy?'],
  D: ['dahon', 'float', 'May dahon sa ulo ko. Nahulog na!', 'Pababa. Balik sa itaas. Isang malaking kurba.', 'Maipapakita mo ba sa kamay mo ang paglipad ng dahon?'],
  E: ['eroplano', 'flutter', 'May eroplano sa ulap. Habol, Mango!', 'Pababa. Pahalang sa itaas, sa gitna at sa ibaba.', 'Kaya mo bang paliparin na parang eroplano ang kamay mo?'],
  F: ['Filipino', 'wave', 'Kumusta! Nag-uusap tayo sa wikang Filipino.', 'Pababa. Pahalang sa itaas at sa gitna.', 'Kaya mo bang kumaway at sabihin ang “Kumusta” kay Mango?'],
  G: ['gabi', 'twinkle', 'Gabi na. Kumikislap ang mga bituin!', 'Paikot, pataas nang kaunti, saka paloob.', 'Kaya mo bang igalaw ang mga daliri na parang kumikislap na bituin?'],
  H: ['hangin', 'sway', 'Humihip ang hangin. Gumalaw ang mga puno!', 'Dalawang guhit pababa. Pagdugtungin sa gitna.', 'Kaya mo bang umindayog nang kaunti na parang puno sa hangin?'],
  I: ['isda', 'wave', 'May maliit na isda sa ilalim ng tulay!', 'Pababa. Pahalang sa itaas at sa ibaba.', 'Kaya mo bang igalaw ang palad na parang buntot ng isda?'],
  J: ['jeep', 'bounce', 'Bip, bip! Nandito na ang jeep.', 'Pababa, saka pakurba sa kaliwa.', 'Kaya mo bang paikutin ang kunwaring manibela ng jeep?'],
  K: ['kamay', 'wave', 'May pakpak si Mango. Ikaw ay may kamay!', 'Pababa. Pahilis papunta sa gitna, saka palabas.', 'Kaya mo bang idikit sa hinlalaki ang bawat daliri ng isang kamay?'],
  L: ['lapis', 'float', 'Kunwari, lapis ang daliri natin!', 'Diretso pababa, saka pakanan.', 'Kaya mo bang gumuhit ng malaking L sa hangin gamit ang daliri?'],
  M: ['Mango', 'flutter', 'Ako si Shady! Heto na ang kaibigan kong ibon na si Mango!', 'Sundan ng daliri mo ang bituin ni Mango.', 'Kaya mo bang bakasin ang titik M sa hangin?'],
  N: ['niyog', 'sway', 'May tatlong niyog sa puno. Isa, dalawa, tatlo!', 'Pababa. Balik sa itaas. Pahilis pababa, saka pataas.', 'Kaya mo bang gumawa ng tatlong bilog na niyog sa hangin?'],
  Ñ: ['Niño', 'wave', 'Kumaway ang kaibigan nating si Niño!', 'Isulat ang N. Lagyan ng alon sa ibabaw.', 'Kaya mo bang gumuhit ng maliit na alon sa hangin sa ibabaw ng N?'],
  Ng: ['ngiti', 'peek', 'Ang lapad ng ngiti ni Mango!', 'Unahin ang malaking N. Isunod ang maliit na g.', 'Kaya mo bang ngumiti nang maliit, pagkatapos ay ngumiti nang malaki?'],
  O: ['orasan', 'spin', 'Tik, tak! Umiikot ang kamay ng orasan.', 'Paikot hanggang sa pinagsimulan.', 'Kaya mo bang paikutin ang daliri na parang kamay ng orasan?'],
  P: ['pusa', 'peek', 'Miyaw! Ako si Shady, isang pusa.', 'Pababa. Balik sa itaas. Pakurba hanggang gitna.', 'Kaya mo bang gawing bigote ng pusa ang mga daliri mo?'],
  Q: ['Quezon', 'wave', 'Kaway tayo sa mga kaibigan natin sa Quezon!', 'Gumawa ng bilog. Lagyan ng maikling buntot.', 'Kaya mo bang gumawa ng bilog na may buntot sa hangin?'],
  R: ['rosas', 'float', 'May rosas sa hardin. Ang bango!', 'Pababa. Pakurba sa itaas. Pahilis pababa.', 'Kaya mo bang ibuka ang palad na parang rosas na namumukadkad?'],
  S: ['saging', 'sway', 'Tingnan mo ang kurba ng saging!', 'Pakurba sa kaliwa, saka sa kanan.', 'Kaya mo bang ikurba ang isang daliri na parang saging?'],
  T: ['tala', 'twinkle', 'May tala sa langit. Ang liwanag!', 'Diretso pababa. Pahalang sa itaas.', 'Kaya mo bang ituro kung saan mo gustong maglagay ng tala sa langit?'],
  U: ['ulan', 'rain', 'Patak, patak. Narito na ang ulan!', 'Pababa, pakurba sa ilalim, saka pataas.', 'Kaya mo bang patunugin sa palad mo ang mahinang patak ng ulan?'],
  V: ['Vigan', 'bounce', 'Klip, klop! May kalesa sa Vigan.', 'Pahilis pababa. Pahilis pataas.', 'Kaya mo bang gawing V ang dalawang daliri at palakarin na parang kabayo?'],
  W: ['watawat', 'sway', 'Kumakaway sa hangin ang watawat!', 'Pababa, pataas, pababa, pataas!', 'Kaya mo bang iwagayway ang kamay mo na parang watawat?'],
  X: ['X-ray', 'peek', 'Sa X-ray, kita ang mga buto sa kamay!', 'Pahilis pababa. Krusan ng isa pang guhit.', 'Kaya mo bang pagkrusin ang dalawang daliri para makagawa ng X?'],
  Y: ['yakap', 'hug', 'Isang mahigpit na yakap mula kay Mango!', 'Pagtagpuin ang dalawang pahilis. Diretso pababa.', 'Kaya mo bang yakapin nang marahan ang sarili mo?'],
  Z: ['Zamboanga', 'float', 'Makulay ang layag ng mga bangka sa Zamboanga!', 'Pahalang, pahilis pababa, saka pahalang ulit.', 'Anong kulay sa paligid mo ang pipiliin mo para sa layag?'],
}

export const alphabet = { en: Object.keys(english), fil: Object.keys(filipino) }
export function letterKey(letter: string) {
  return letter === 'Ñ' ? 'enye' : letter.toLowerCase()
}

function lines(lang: Lang, letter: string, [word, , opening, strokes, activity]: Script): [Phase, string][] {
  const fil = lang === 'fil'
  const intro = fil
    ? letter === 'Ñ' ? 'May titik Ñ sa pangalang Niño.'
      : letter === 'M' ? 'Sa titik M nagsisimula ang pangalang Mango!'
      : `Titik ${letter} para sa ${word}!`
    : letter === 'X' ? 'Fox ends with X!' : `${letter} is for ${word}!`
  const cues: [Phase, string][] = [['look', opening], ['letter', intro]]
  if (letter === 'M') cues.push(
    ['listen', fil ? 'Pagdikitin ang mga labi. Sabayan mo ako.' : 'Close your lips and hum with me.'],
    ['hum', 'Mmmmm!'], ['word', 'Mango!'],
    ['write', strokes],
    ['down', fil ? 'Magsimula sa itaas. Diretso pababa.' : 'Start at the top. Go straight down.'],
    ['lift', fil ? 'Iangat ang daliri. Balik sa itaas.' : 'Lift your finger. Back to the top.'],
    ['slant', fil ? 'Pahilis pababa sa gitna.' : 'Slant down to the middle.'],
    ['up', fil ? 'Pahilis pataas.' : 'Slant back up.'],
    ['finish', fil ? 'At diretso pababa!' : 'And straight down!'],
  )
  else cues.push(['write', strokes])
  cues.push(['try', activity])
  return cues
}

export function storyFor(lang: Lang, letter: string): Story {
  const script = (lang === 'fil' ? filipino : english)[letter]
  const [word, motion] = script
  const key = lang + '-' + letterKey(letter)
  const times = storyTimes[key]
  const cues = lines(lang, letter, script).map(([id, text], i) => ({
    id, text, start: times[i], seconds: times[i + 1] - times[i],
  }))
  return {
    lang, letter, word, motion, cues,
    title: letter === 'M' ? (lang === 'en' ? 'M is for Mango!' : 'M para kay Mango!') : cues[1].text,
    url: `/packs/media/stories/${key}.mp3`,
    duration: times[times.length - 1],
  }
}
