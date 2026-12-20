import { useCopy } from './Language'
// Accessibility adjustments: a small first-party panel (no third-party overlay, nothing loaded from outside).
// Each setting is a data-a11y-* attribute on <html>, styled in styles.css, and re-applied before first paint
// by the small script in index.html's <head>. Saved on this phone only, under localStorage `mm.a11y`.
import { useEffect, useRef, useState } from 'preact/hooks'

const KEY = 'mm.a11y'
const THEME_KEY = 'mm.theme'
type Theme = 'light' | 'dark' | 'auto'
interface Settings { text: number; contrast: boolean; font: boolean; spacing: boolean; links: boolean; motion: boolean }
type Toggle = Exclude<keyof Settings, 'text'>
const DEFAULTS: Settings = { text: 0, contrast: false, font: false, spacing: false, links: false, motion: false }

function load(): Settings {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return { ...DEFAULTS } }
}

function apply(s: Settings) {
  const el = document.documentElement
  const set = (name: string, on: boolean, value = '') => (on ? el.setAttribute('data-a11y-' + name, value) : el.removeAttribute('data-a11y-' + name))
  set('text', s.text > 0, String(s.text))
  for (const key of Object.keys(DEFAULTS) as (keyof Settings)[]) if (key !== 'text') set(key, s[key])
}

function loadTheme(): Theme {
  try {
    const value = localStorage.getItem(THEME_KEY)
    return value === 'light' || value === 'dark' ? value : 'auto'
  } catch { return 'auto' }
}

function applyTheme(theme: Theme) {
  const device = matchMedia('(prefers-color-scheme: dark)')
  const mode = theme === 'auto' ? (device.matches ? 'dark' : 'light') : theme
  document.documentElement.dataset.theme = mode
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#102323' : '#fffdf5')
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
  const { tr } = useCopy()
  const TOGGLES: { key: Toggle; label: string; hint: string }[] = [
    { key: 'contrast', label: tr('High contrast', 'Mataas na contrast'), hint: tr('Stronger text and borders', 'Mas malinaw na teksto at hangganan') },
    { key: 'font', label: tr('Readable font', 'Madaling basahing titik'), hint: tr('Plain, wide letters', 'Payak at malalapad na titik') },
    { key: 'spacing', label: tr('More spacing', 'Dagdag na espasyo'), hint: tr('Roomier lines and words', 'Mas maluwag ang mga linya at salita') },
    { key: 'links', label: tr('Underline links', 'Salungguhitan ang mga link'), hint: tr('Every link gets a line', 'May guhit sa ilalim ng bawat link') },
    { key: 'motion', label: tr('Stop motion', 'Ihinto ang galaw'), hint: tr('No animations; videos paused', 'Hihinto ang mga animation at video') },
  ]
  const SIZES = [tr('Default', 'Karaniwan'), tr('Large', 'Malaki'), tr('Larger', 'Mas malaki')]
  const [open, setOpen] = useState(false)
  const [s, setS] = useState(load)
  const [theme, setTheme] = useState<Theme>(loadTheme)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    apply(s)
    try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage full or blocked */ }
  }, [s])
  useEffect(() => {
    applyTheme(theme)
    try { localStorage.setItem(THEME_KEY, theme) } catch { /* Keep this selection for the current visit. */ }
    if (theme !== 'auto') return
    const device = matchMedia('(prefers-color-scheme: dark)')
    const update = () => applyTheme('auto')
    device.addEventListener('change', update)
    return () => device.removeEventListener('change', update)
  }, [theme])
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

  const changed = JSON.stringify(s) !== JSON.stringify(DEFAULTS) || theme !== 'auto'
  const close = () => { setOpen(false); btn.current?.focus() }

  return (
    <div class="a11y noprint">
      <button ref={btn} class="a11y-btn" type="button" aria-expanded={open} aria-controls="a11y-panel" aria-label={tr('Accessibility adjustments', 'Mga pagsasaayos sa aksesibilidad')} onClick={() => setOpen(o => !o)}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="4.6" r="1.7" /><path d="M4.5 8.6c2.4.9 4.9 1.3 7.5 1.3s5.1-.4 7.5-1.3" /><path d="M12 9.9v4.8" /><path d="M8.3 21l3.7-6.3L15.7 21" />
        </svg>
        {changed && <span class="a11y-dot" aria-hidden="true" />}
      </button>
      {open && (
        <div ref={panel} class="a11y-panel" id="a11y-panel" role="dialog" aria-labelledby="a11y-h" tabIndex={-1}>
          <div class="a11y-head">
            <h2 id="a11y-h">{tr('Accessibility adjustments', 'Mga pagsasaayos sa aksesibilidad')}</h2>
            <button class="a11y-x" type="button" aria-label={tr('Close accessibility adjustments', 'Isara ang mga pagsasaayos sa aksesibilidad')} onClick={close}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <div role="group" aria-labelledby="a11y-size">
            <p class="a11y-lab" id="a11y-size">{tr('Text size', 'Laki ng teksto')}</p>
            <div class="a11y-seg">
              {SIZES.map((label, i) => (
                <button key={label} type="button" aria-pressed={s.text === i} onClick={() => setS(v => ({ ...v, text: i }))}>
                  <span aria-hidden="true" style={{ fontSize: 13 + i * 3 }}>A</span> {label}
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby="a11y-appearance">
            <p class="a11y-lab" id="a11y-appearance">{tr('Appearance', 'Hitsura')}</p>
            <div class="a11y-seg">
              {([
                ['light', tr('Light', 'Maliwanag')],
                ['dark', tr('Dark', 'Madilim')],
                ['auto', tr('Auto', 'Awtomatiko')],
              ] as const).map(([value, label]) => (
                <button key={value} type="button" aria-pressed={theme === value} onClick={() => setTheme(value)}>{label}</button>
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
            <button class="btn alt" type="button" disabled={!changed} onClick={() => { setS({ ...DEFAULTS }); setTheme('auto') }}>{tr('Reset everything', 'Ibalik ang lahat sa dati')}</button>
            <p>{tr('Saved on this phone only.', 'Sa teleponong ito lang nakatabi.')}</p>
          </div>
        </div>
      )}
    </div>
  )
}
