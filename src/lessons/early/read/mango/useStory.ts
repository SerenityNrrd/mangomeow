import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { classroom, localMedia } from '../../../../lib/classroom'
import { recording, story } from '../../../../lib/mango'
import { savedClips, voiceDownloads } from '../../../../lib/packs'
import { stopSpeaking } from '../../../../lib/speak'
import { clipUrl, type Lang } from '../../../../lib/voice'

export function useStill() {
  const [query] = useState(() => matchMedia('(prefers-reduced-motion: reduce)'))
  const read = () => query.matches || document.documentElement.hasAttribute('data-a11y-motion')
  const [still, set] = useState(read)
  useLayoutEffect(() => {
    const update = () => set(read())
    const watch = new MutationObserver(update)
    watch.observe(document.documentElement, { attributeFilter: ['data-a11y-motion'] })
    query.addEventListener('change', update)
    return () => { watch.disconnect(); query.removeEventListener('change', update) }
  }, [])
  return still
}

// One tap unlocks one player for the whole story. Keep a cue on screen while
// its MP3 loads. A missing recording leaves the caption and movement intact.
export function useStory(lang: Lang, still: boolean, onFinish: () => void) {
  const audio = useRef<HTMLAudioElement>(null)
  const [frame, setFrame] = useState({ index: -1, elapsed: 0 })
  const [playing, play] = useState(false)
  const [silent, setSilent] = useState(false)
  const [missing, setMissing] = useState(false)
  const [replay, restart] = useState(0)
  const { index, elapsed } = frame
  const cue = story[index]
  const ready = useRef(false)

  const generation = useRef(0)
  async function speak(text: string, language: Lang) {
    const a = audio.current!
    a.pause()
    const url = clipUrl(text, language)
    ready.current = (navigator.onLine && voiceDownloads() !== 'never') || savedClips().has(url)
    if (!ready.current) { setMissing(true); return }
    const request = ++generation.current
    let src = url
    if (classroom) {
      try { src = await localMedia(url) }
      catch { if (request === generation.current) { ready.current = false; setMissing(true) }; return }
      if (request !== generation.current || audio.current !== a) return
    }
    a.src = src
    resume()
  }

  function resume() {
    const a = audio.current!
    a.play().catch(e => {
      if (e.name === 'AbortError' || audio.current !== a) return
      ready.current = false
      setMissing(true)
    })
  }

  function pause() {
    generation.current++
    audio.current?.pause()
    play(false)
  }

  function start(i = 0) {
    if (i === 0) {
      stopSpeaking()
      restart(n => n + 1)
      setMissing(false)
    }
    setFrame({ index: i, elapsed: 0 })
    play(true)
    speak(...recording(story[i], lang))
  }

  function toggle() {
    if (playing) return pause()
    if (!cue) return start()
    if (ready.current && !audio.current!.ended) resume()
    play(true)
  }

  useLayoutEffect(() => {
    const a = audio.current!
    const hide = () => { if (document.hidden) pause() }
    document.addEventListener('visibilitychange', hide)
    return () => { a.pause(); document.removeEventListener('visibilitychange', hide) }
  }, [])

  useLayoutEffect(() => {
    if (!playing) return
    let request: number
    let previous = performance.now()
    let lastPaint = previous
    let time = elapsed
    let waiting = 0
    function tick(now: number) {
      const a = audio.current!
      const delta = Math.max(0, now - previous) / 1000
      previous = now
      if (ready.current && !a.ended) {
        // Follow the actual voice through buffering, pause and resume.
        waiting = a.currentTime > time ? 0 : waiting + delta
        time = a.currentTime
        if (waiting > 4) {
          a.pause()
          ready.current = false
          setMissing(true)
        }
      } else time += delta
      if (time >= cue.seconds && (!ready.current || a.ended)) {
        if (index + 1 < story.length) start(index + 1)
        else { pause(); onFinish() }
        return
      }
      // The illustration needs only 30 frames per second. With motion off,
      // change the picture once per caption and update the time once a second.
      if (now - lastPaint >= (still ? 1000 : 32)) {
        setFrame({ index, elapsed: Math.min(time, cue.seconds) })
        lastPaint = now
      }
      request = requestAnimationFrame(tick)
    }
    request = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(request)
  }, [playing, index, replay, still])

  const seconds = cue ? story.slice(0, index).reduce((sum, c) => sum + c.seconds, elapsed) : 0
  return { audio, cue, playing, pause, toggle, start, speak, missing, silent, setSilent, seconds, fraction: cue ? elapsed / cue.seconds : 0 }
}
