import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { classroom, localMedia } from '../../../../lib/classroom'
import type { Story } from '../../../../lib/mango'
import { offlineRecording, savedClips, voiceDownloads } from '../../../../lib/packs'
import { stopSpeaking } from '../../../../lib/speak'
import { clipUrl, recordingUrl, type Lang } from '../../../../lib/voice'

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

// The recording is the clock, including its pauses. With no voice pack,
// run the same timeline locally so neither reading nor gestures require audio.
export function useStory(story: Story, still: boolean, silent: boolean) {
  const audio = useRef<HTMLAudioElement>(null)
  const [seconds, setSeconds] = useState(-1)
  const [playing, play] = useState(false)
  const [missing, setMissing] = useState(false)
  const request = useRef(0)
  const source = useRef('')
  const time = useRef(0)
  const finished = seconds >= story.duration
  const cue = story.cues.find(c => c.start <= seconds && seconds < c.start + c.seconds) ?? (finished ? story.cues[story.cues.length - 1] : undefined)

  function pause() {
    request.current++
    audio.current?.pause()
    play(false)
  }

  async function load(url: string, at = 0) {
    const a = audio.current!
    const token = ++request.current
    a.pause()
    source.current = ''
    setMissing(false)
    try {
      let src: string | undefined
      if (classroom) src = await localMedia(url)
      else if ((navigator.onLine && voiceDownloads() !== 'never') || savedClips().has(url)) src = recordingUrl(url)
      else if (url !== story.url) src = await offlineRecording(url)
      if (token !== request.current) return
      if (!src) { setMissing(true); return }
      source.current = url
      if (a.getAttribute('src') !== src) a.src = src
      a.currentTime = at
      await a.play()
    } catch {
      if (token === request.current) {
        source.current = ''
        setMissing(true)
      }
    }
  }

  function start(at = 0) {
    stopSpeaking()
    time.current = at
    setSeconds(at)
    play(true)
    load(story.url, at)
  }

  function toggle() {
    if (playing) pause()
    else start(finished ? 0 : time.current)
  }

  useLayoutEffect(() => {
    const a = audio.current!
    const hide = () => { if (document.hidden) pause() }
    document.addEventListener('visibilitychange', hide)
    return () => {
      request.current++
      a.pause()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])

  useLayoutEffect(() => {
    if (!playing) return
    let frame: number
    let previous = performance.now()
    let lastPaint = previous
    let waiting = 0
    function tick(now: number) {
      const a = audio.current!
      const delta = Math.max(0, now - previous) / 1000
      previous = now
      if (source.current === story.url) {
        waiting = a.currentTime > time.current ? 0 : waiting + delta
        time.current = a.ended ? story.duration : a.currentTime
        if (waiting > 5) {
          a.pause()
          source.current = ''
          setMissing(true)
        }
      } else if (missing) time.current += delta
      if (time.current >= story.duration) {
        setSeconds(story.duration)
        pause()
        return
      }
      if (now - lastPaint >= (still ? 150 : 32)) {
        setSeconds(time.current)
        lastPaint = now
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, missing, still, story])

  function speak(text: string, lang: Lang) {
    if (!silent) load(clipUrl(text, lang))
  }
  return { audio, cue, playing, pause, toggle, start, speak, missing, finished,
    seconds: Math.max(seconds, 0), fraction: cue ? Math.min(1, (seconds - cue.start) / cue.seconds) : 0 }
}
