// Play the recorded Edge voice on demand. Only bulk downloads of a week's
// recordings depend on Wi-Fi detection. Saved clips also play offline.
import { classroom, localMedia } from './classroom'
import { savedClips, voiceDownloads } from './packs'
import { clipUrl, type Lang } from './voice'

// One audio element for the whole app: once a tap has started it, phones (iPhones especially)
// let it play again later without a tap, e.g. when a question reads itself out.
let player: HTMLAudioElement | null = null
let queue: [string, Lang][] = []
export type AudioHelp = 'tap' | 'retry' | null
let help: AudioHelp = null
let notify: ((state: AudioHelp) => void) | undefined

export function onAudioHelp(listener: (state: AudioHelp) => void) {
  notify = listener
  listener(help)
  return () => { notify = undefined }
}

function setHelp(state: AudioHelp) {
  help = state
  notify?.(state)
}

/** A phone can require the first call to play() to come directly from a tap. */
export function retryAudio() {
  if (!help) return
  setHelp(null)
  playNext()
}

export const playing = (text: string, lang: Lang) =>
  !!player && !player.paused && !player.ended && player.dataset.clip === clipUrl(text, lang)

function robot(text: string, lang: Lang) {
  try {
    const u = new SpeechSynthesisUtterance(text)
    u.rate = 0.8
    u.lang = lang === 'fil' ? 'fil-PH' : 'en-US'
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  } catch { /* no voice on this device: the text on screen still works */ }
}

async function playNext() {
  const next = queue.shift()
  if (!next || !player) return
  const [text, lang] = next
  const url = clipUrl(text, lang)
  const current = queue
  let source = url
  if (classroom) {
    try { source = await localMedia(url) }
    catch {
      if (queue === current) { queue.unshift(next); setHelp('retry') }
      return
    }
    if (queue !== current) return
  } else if (!savedClips().has(url) && (!navigator.onLine || voiceDownloads() === 'never')) {
    // The app also saves demo audio outside the weekly pack index. Keep online
    // playback synchronous so a phone can start it directly from the child's tap.
    const cached = navigator.serviceWorker?.controller && 'caches' in window && await caches.match(url).catch(() => undefined)
    if (queue !== current) return
    if (!cached) {
      robot([text, ...queue.filter(q => q[1] === lang).map(q => q[0])].join(' '), lang)
      queue = []
      return
    }
  }
  player.dataset.clip = url
  player.src = source
  player.play().catch((e: unknown) => {
    // An interrupted recording must never replace a newer prompt.
    if (queue !== current) return
    queue.unshift(next)
    setHelp(e instanceof DOMException && e.name === 'NotAllowedError' ? 'tap' : 'retry')
  })
}

/** Stop a prompt when leaving a practice activity. */
export function stopSpeaking() {
  setHelp(null)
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
  setHelp(null)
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
