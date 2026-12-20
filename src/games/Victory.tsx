import type { ComponentChildren } from 'preact'
import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { useCopy } from '../Language'
import { Icon } from '../Sketch'
import css from './victory.css?inline'

// Keep the party transient. A game saves the win before showing it, so
// restoring a finished board never replays the music or steals focus.
type Note = [start: number, pitch: number, duration: number, slideTo?: number]
export function useVictory(notes: Note[], voice: OscillatorType = 'sine') {
  const [open, setOpen] = useState(false)
  const audio = useRef<AudioContext>()
  function stop() {
    void audio.current?.close().catch(() => {})
    audio.current = undefined
  }
  useLayoutEffect(() => stop, [])
  function start(sound: boolean) {
    setOpen(true)
    if (!sound || !window.AudioContext) return
    try {
      stop()
      const ctx = audio.current = new AudioContext()
      void ctx.resume().catch(() => {})
      const now = ctx.currentTime
      for (const [delay, pitch, duration, end] of notes) {
        const t = now + delay
        const note = ctx.createOscillator(), gain = ctx.createGain()
        note.type = voice
        note.frequency.setValueAtTime(pitch, t)
        if (end) note.frequency.exponentialRampToValueAtTime(end, t + duration * .7)
        gain.gain.setValueAtTime(0, t)
        gain.gain.linearRampToValueAtTime(.072, t + .014)
        gain.gain.exponentialRampToValueAtTime(.0001, t + duration)
        note.connect(gain).connect(ctx.destination)
        note.start(t)
        note.stop(t + duration)
      }
    } catch { stop() }
  }
  return { open, start, stop, close() { stop(); setOpen(false) } }
}

interface Props {
  theme: 'island' | 'cards' | 'book'
  victory: ReturnType<typeof useVictory>
  title: string
  achievement: string
  reward: ComponentChildren
  children: ComponentChildren
  action: string
  next: () => void
  dismiss: () => void
  sound: boolean
  toggle: () => void
}

export function Victory({ theme, victory, title, achievement, reward, children, action, next, dismiss, sound, toggle }: Props) {
  const { tr } = useCopy()
  const modal = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = modal.current!
    // A trail can finish on pointerup. Let its synthesized tap land before
    // putting a new button underneath the child's finger.
    const frame = requestAnimationFrame(() => {
      dialog.showModal()
      dialog.querySelector('button')?.focus({ preventScroll: true })
      dialog.scrollTop = 0
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return <dialog class={'mm-win win-' + theme} ref={modal}
    aria-labelledby="win-title win-level" aria-describedby="win-reward"
    onClose={event => {
      victory.close()
      if (event.currentTarget.returnValue === 'next') next()
      else dismiss()
    }}>
    <style>{css}</style>
    <div class="win-stage">
      <h2 id="win-title">{title}</h2>
      <p id="win-level">{achievement}</p>
      {children}
    </div>
    <p id="win-reward">{reward}</p>
    <div class="win-actions">
      <button type="button" class="win-next" onClick={() => modal.current?.close('next')}>
        {action}<Icon n="next"/>
      </button>
      <button type="button" class="win-sound" aria-pressed={sound}
        aria-label={theme === 'book' ? tr('Celebration music', 'Musika sa pagdiriwang') : tr('Game sounds', 'Tunog ng laro')}
        onClick={() => { victory.stop(); toggle() }}><Icon n="speaker"/></button>
    </div>
  </dialog>
}
