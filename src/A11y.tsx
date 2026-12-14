// Accessibility adjustments: a small first-party panel (no third-party overlay, nothing loaded from outside).
// Each setting is a data-a11y-* attribute on <html>, styled in styles.css, and re-applied before first paint
// by the small script in index.html's <head>. Saved on this phone only, under localStorage `mm.a11y`.
import { useEffect, useRef, useState } from 'preact/hooks'

const KEY = 'mm.a11y'
interface Settings { text: number; contrast: boolean; font: boolean; spacing: boolean; links: boolean; motion: boolean }
type Toggle = Exclude<keyof Settings, 'text'>
const DEFAULTS: Settings = { text: 0, contrast: false, font: false, spacing: false, links: false, motion: false }

const TOGGLES: { key: Toggle; label: string; hint: string }[] = [
  { key: 'contrast', label: 'High contrast', hint: 'Stronger text and borders' },
  { key: 'font', label: 'Readable font', hint: 'Plain, wide letters' },
  { key: 'spacing', label: 'More spacing', hint: 'Roomier lines and words' },
  { key: 'links', label: 'Underline links', hint: 'Every link gets a line' },
  { key: 'motion', label: 'Stop motion', hint: 'No animations; videos paused' },
]
const SIZES = ['Default', 'Large', 'Larger']

function load(): Settings {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return { ...DEFAULTS } }
}

function apply(s: Settings) {
  const el = document.documentElement
  const set = (name: string, on: boolean, value = '') => (on ? el.setAttribute('data-a11y-' + name, value) : el.removeAttribute('data-a11y-' + name))
  set('text', s.text > 0, String(s.text))
  for (const t of TOGGLES) set(t.key, s[t.key])
}

/** Pauses every video and audio on the page, and keeps pausing new ones while "Stop motion" is on. */
function usePauseMedia(on: boolean) {
  useEffect(() => {
    if (!on) return
    const pause = () => document.querySelectorAll('video, audio[autoplay]').forEach(m => { (m as HTMLMediaElement).pause(); m.removeAttribute('autoplay') })
    pause()
    const watch = new MutationObserver(pause)
    watch.observe(document.body, { childList: true, subtree: true })
    return () => watch.disconnect()
  }, [on])
}

export function A11y() {
  const [open, setOpen] = useState(false)
  const [s, setS] = useState(load)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    apply(s)
    try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage full or blocked */ }
  }, [s])
  usePauseMedia(s.motion)

  useEffect(() => {
    if (!open) return
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus() } }
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (panel.current?.contains(t) || btn.current?.contains(t)) return
      setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown) }
  }, [open])

  const changed = JSON.stringify(s) !== JSON.stringify(DEFAULTS)
  const close = () => { setOpen(false); btn.current?.focus() }

  return (
    <div class="a11y noprint">
      <button ref={btn} class="a11y-btn" type="button" aria-expanded={open} aria-controls="a11y-panel" aria-label="Accessibility adjustments" onClick={() => setOpen(o => !o)}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="4.6" r="1.7" /><path d="M4.5 8.6c2.4.9 4.9 1.3 7.5 1.3s5.1-.4 7.5-1.3" /><path d="M12 9.9v4.8" /><path d="M8.3 21l3.7-6.3L15.7 21" />
        </svg>
        {changed && <span class="a11y-dot" aria-hidden="true" />}
      </button>
      {open && (
        <div ref={panel} class="a11y-panel" id="a11y-panel" role="dialog" aria-labelledby="a11y-h" tabIndex={-1}>
          <div class="a11y-head">
            <h2 id="a11y-h">Accessibility adjustments</h2>
            <button class="a11y-x" type="button" aria-label="Close accessibility adjustments" onClick={close}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <div role="group" aria-labelledby="a11y-size">
            <p class="a11y-lab" id="a11y-size">Text size</p>
            <div class="a11y-seg">
              {SIZES.map((label, i) => (
                <button key={label} type="button" aria-pressed={s.text === i} onClick={() => setS(v => ({ ...v, text: i }))}>
                  <span aria-hidden="true" style={{ fontSize: 13 + i * 3 }}>A</span> {label}
                </button>
              ))}
            </div>
          </div>
          <div class="a11y-grid">
            {TOGGLES.map(t => (
              <button key={t.key} type="button" class="a11y-opt" aria-pressed={s[t.key]} onClick={() => setS(v => ({ ...v, [t.key]: !v[t.key] }))}>
                <span class="a11y-check" aria-hidden="true">{s[t.key] ? '✓' : ''}</span>
                <span><b>{t.label}</b><small>{t.hint}</small></span>
              </button>
            ))}
          </div>
          <div class="a11y-foot">
            <button class="btn alt" type="button" disabled={!changed} onClick={() => setS({ ...DEFAULTS })}>Reset everything</button>
            <p>Saved on this phone only.</p>
          </div>
        </div>
      )}
    </div>
  )
}
