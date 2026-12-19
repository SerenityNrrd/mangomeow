// Says words aloud with recorded neural-voice clips (made by scripts/voices.ts, shipped in the weekly packs,
// so they play offline). If a clip is not saved on the phone, the phone's own voice says it instead:
// a clip is only fetched over the network on Wi-Fi, or when a grown-up chose to always download voices,
// so speaking never uses mobile data without their say.
import { connectionType, savedClips, voiceDownloads } from './packs'
import { clipUrl, type Lang } from './voice'

// One audio element for the whole app: once a tap has started it, phones (iPhones especially)
// let it play again later without a tap, e.g. when a question reads itself out.
let player: HTMLAudioElement | null = null
let queue: [string, Lang][] = []

function robot(text: string, lang: Lang) {
  try {
    const u = new SpeechSynthesisUtterance(text)
    u.rate = 0.8
    u.lang = lang === 'fil' ? 'fil-PH' : 'en-US'
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  } catch { /* no voice on this device: the text on screen still works */ }
}

/** A clip can play if it is saved, or if fetching it costs no mobile data (or the family said that's fine). */
const canPlay = (url: string) =>
  savedClips().has(url) || (navigator.onLine && (connectionType() === 'wifi' || voiceDownloads() === 'always'))

function playNext() {
  const next = queue.shift()
  if (!next || !player) return
  const [text, lang] = next
  const url = clipUrl(text, lang)
  if (!canPlay(url)) { robot([text, ...queue.filter(q => q[1] === lang).map(q => q[0])].join(' '), lang); queue = []; return }
  player.src = url
  player.play().catch((e: unknown) => {
    // Blocked until the child taps, or cut off by the next word: nothing to do. Missing clip: use the phone's voice for the rest.
    if (e instanceof DOMException && (e.name === 'NotAllowedError' || e.name === 'AbortError')) return
    robot([text, ...queue.filter(q => q[1] === lang).map(q => q[0])].join(' '), lang); queue = []
  })
}

/** Stop a prompt when leaving a practice activity. */
export function stopSpeaking() {
  queue = []
  player?.pause()
  try { speechSynthesis.cancel() } catch { /* no system voice */ }
}

/** Says a word, or several in a row (["4", "and", "3"]). A new call cuts off whatever is playing. */
export function speak(text: string | string[], lang: Lang = 'en') {
  speakAll((Array.isArray(text) ? text : [text]).map(t => [t, lang]))
}

/** Says phrases in a row, each in its own language: speakAll([['Ilan ang mangga?', 'fil'], ['How many mangoes?', 'en']]). */
export function speakAll(parts: [string, Lang][]) {
  try { speechSynthesis.cancel() } catch { /* none */ }
  if (!parts.length) return
  if (typeof Audio === 'undefined') return robot(parts.map(p => p[0]).join(' '), parts[0][1])
  if (!player) {
    player = new Audio()
    player.preload = 'auto'
    player.addEventListener('ended', playNext)
  }
  player.pause()
  queue = [...parts]
  playNext()
}
