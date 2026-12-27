import { useLessonSession } from '../../session'
import { useCopy } from '../../../Language'
// Shared pieces for the early math engines (Pre-K1, Pre-K2, Kindergarten).
// Pre-readers hear every instruction: the words live in the lesson pack (so each has a recorded clip),
// never in this code. Numbers are said in English, as many Filipino homes and schools count.
import type { JSX } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import { offlineBisaya, usePair, useLocalVoice, translation } from '../../Guide'
import { speakAll, stopSpeaking } from '../../../lib/speak'
import type { Lang } from '../../../lib/voice'
import { Pic, rand, shuffle } from '../../parts'

/** A phrase in Filipino and English. Every one in a pack is recorded (see the pack's `say`). */
export interface Say { fil: string; en: string }
/** A thing to count or compare: its picture, and an English word for screen readers and the answer list. */
export interface Thing { pic: string; alt: string; many: string }

export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]

/** Filipino first, then English. `n` (a number) is said after each, in English: "Anong numero ang kasunod ng … 23". */
export function sayBoth(p: Say, n?: number) {
  const parts: [string, Lang][] = [[p.fil, 'fil']]
  if (n !== undefined) parts.push([String(n), 'en'])
  parts.push([p.en, 'en'])
  if (n !== undefined) parts.push([String(n), 'en'])
  speakAll(parts)
}

export function useSay() {
  const pair = usePair()
  const voice = useLocalVoice('ceb')
  return (say: Say, n?: number) => {
    const ceb = translation(say.en)
    if (pair === 'en' || pair === 'ceb') {
      const english = () => speakAll(n === undefined ? [[say.en,'en']] : [[say.en,'en'],[String(n),'en']])
      stopSpeaking()
      const clip = pair === 'ceb' && ceb && offlineBisaya(ceb)
      if (clip) {
        const number: [string, Lang][] = n === undefined ? [] : [[String(n),'en']]
        speakAll([clip, ...number, [say.en,'en'], ...number])
      } else if (pair === 'ceb' && ceb && voice) {
        const u = new SpeechSynthesisUtterance(ceb + (n === undefined ? '' : ' ' + n))
        u.voice = voice
        u.lang = voice.lang
        u.rate = 0.9
        u.onend = english
        u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') english() }
        speechSynthesis.speak(u)
      } else english()
      return
    }
    sayBoth(say,n)
  }
}

/** The spoken instruction: said when it appears, again on the big button. The words are shown too, for the grown-up. */
export function Hear({ say, n, secret, instruction }: { say: Say; n?: number; secret?: boolean; instruction?: Say }) {
  const { lang, tr } = useCopy()
  const session = useLessonSession()
  const pair = usePair()
  const speakPair = useSay()
  const play = () => {
    if (pair !== 'default') return speakPair(say,n)
    if (lang === 'en') return sayBoth(say, n)
    const parts: [string, Lang][] = [[say.fil, 'fil']]
    if (n !== undefined) parts.push([String(n), 'en'])
    speakAll(parts)
  }
  useEffect(() => {
    if (session?.paused) return
    const t = setTimeout(play, 350)
    return () => clearTimeout(t)
  }, [say.fil, n, lang, pair, session?.paused])
  // `secret`: the number is the answer to find, so it is heard but not shown.
  const tail = n === undefined || secret ? '' : ` ${n}`
  return (
    <div class="em-hear">
      {pair === 'ceb' || pair === 'en' ? <>
        {pair === 'ceb' && translation((instruction ?? say).en) && <h3 lang="ceb">{translation((instruction ?? say).en)}{instruction ? '' : tail}</h3>}
        <p lang="en" class="note">{(instruction ?? say).en}{instruction ? '' : tail}</p>
      </> : instruction
        ? <h3>{tr(instruction.en, instruction.fil)}</h3>
        : <>
            <h3 lang="fil">{say.fil}{tail}</h3>
            {lang === 'en' && <p class="note">{say.en}{tail}</p>}
          </>}
      <button class="btn alt em-again" onClick={play}><Ear /> {tr(session?.focus || pair === 'ceb' || pair === 'en' ? 'Hear it again' : 'Hear it again · Pakinggan muli', 'Pakinggan muli')}</button>
    </div>
  )
}

export const Ear = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5 2" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" /><path d="M10 10a2 2 0 0 1 4 0" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" /></svg>
)

/** The answer and two (or k-1) near numbers, all within lo..hi, smallest first. */
export function near(answer: number, lo: number, hi: number, k = 3): number[] {
  const set = new Set([answer])
  for (const d of shuffle([-1, 1, -2, 2, -3, 3])) if (set.size < k && answer + d >= lo && answer + d <= hi) set.add(answer + d)
  return [...set].sort((x, y) => x - y)
}

/** A whole number from lo to hi. */
export const between = (lo: number, hi: number) => rand(lo, Math.max(lo, hi))

/** Dots in ten frames (rows of five), so a child who cannot read the numeral yet can match it by counting. */
export function Dots({ n }: { n: number }) {
  const frames = Array.from({ length: Math.ceil(n / 10) || 1 }, (_, f) => Math.min(10, n - f * 10))
  return (
    <span class="em-dots" aria-hidden="true">
      {frames.map((c, f) => <span key={f} class="em-frame">{Array.from({ length: 10 }, (_, i) => <i key={i} class={i < c ? 'on' : ''} />)}</span>)}
    </span>
  )
}

/** A number choice: the numeral, with dots under it for pre-readers. */
export function NumCard({ n, dots }: { n: number; dots?: boolean }) {
  return <span class="em-num" aria-label={String(n)}><b>{n}</b>{dots && <Dots n={n} />}</span>
}

/** `n` copies of a picture in tidy rows of five. `marks[i]` is the number said when picture i was touched (0: not yet).
 *  With `onTap`, any picture not yet counted can be touched, in any order: touch each one once. */
export function Things({ thing, n, size = 40, marks, numbers, onTap, crossed = 0 }: {
  thing: Thing; n: number; size?: number; marks?: number[]; numbers?: boolean; onTap?: (i: number) => void; crossed?: number
}) {
  const { tr } = useCopy()
  return (
    // Five to a row: each picture takes its size plus padding (at least 44px, the touch target) plus the gap.
    <div class="em-things" style={{ maxWidth: `${(Math.max(size + 6, 44) + 4) * 5}px` }}>
      {Array.from({ length: n }, (_, i) => {
        const m = marks?.[i] ?? 0
        const x = i >= n - crossed
        const body = (
          <>
            <Pic name={thing.pic} alt={thing.alt} size={size} />
            {m > 0 && numbers && <small class="em-badge">{m}</small>}
          </>
        )
        return onTap && !m && !x
          ? <button key={i} class={'em-t' + (x ? ' x' : '')} aria-label={tr(`Count this ${thing.alt}`, `Bilangin ang larawang ito (${i + 1})`)} onClick={() => onTap(i)}>{body}</button>
          : <span key={i} class={'em-t' + (m ? ' on' : '') + (x ? ' x' : '')}>{body}</span>
      })}
    </div>
  )
}

/** Counting by touch: each tap marks that picture with the next number and says it. Returns the marks, how many so far, a tap and a reset. */
export function useCount(n: number, from = 0): { marks: number[]; count: number; tap: (i: number) => void; reset: () => void } {
  const [marks, setMarks] = useState<number[]>(() => Array(n).fill(0))
  const count = marks.filter(Boolean).length
  const tap = (i: number) => {
    if (marks[i]) return
    const next = count + 1
    setMarks(marks.map((m, j) => (j === i ? next : m)))
    speakAll([[String(from + next), 'en']])
  }
  return { marks, count, tap, reset: () => setMarks(Array(n).fill(0)) }
}

/** A colored ball, for color questions and patterns. */
export function Ball({ hex, label, size = 52 }: { hex: string; label: string; size?: number }) {
  return <span class="em-ball" role="img" aria-label={label} style={{ background: hex, width: size + 'px', height: size + 'px' }} />
}

export type ShapeId = 'circle' | 'square' | 'triangle' | 'rectangle'

/** Plain geometry, drawn in code so any shape can take any color. */
export function Shape({ id, hex = '#ffc233', size = 56, label, wide }: { id: ShapeId; hex?: string; size?: number; label: string; wide?: boolean }) {
  const s = { fill: hex, stroke: '#6b3f12', 'stroke-width': 4, 'stroke-linejoin': 'round' as const }
  return (
    <svg class="em-shape" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={label}>
      {id === 'circle' && <circle cx="50" cy="50" r="42" {...s} />}
      {id === 'square' && <rect x="12" y="12" width="76" height="76" rx="3" {...s} />}
      {id === 'triangle' && <path d="M50 10 L92 86 L8 86 Z" {...s} />}
      {id === 'rectangle' && (wide ? <rect x="4" y="26" width="92" height="48" rx="3" {...s} /> : <rect x="26" y="4" width="48" height="92" rx="3" {...s} />)}
    </svg>
  )
}

/** Warm colors for shapes, so color is never the clue to a shape question. */
export const SHAPE_COLORS = ['#ffc233', '#f08a6c', '#6dc08b', '#e8a64a', '#d98bb0']

/** The "Next" button at the end of a Learn step. */
export function NextBtn({ ok, last, onClick }: { ok: boolean; last?: boolean; onClick: () => void }) {
  const { tr } = useCopy()
  const pair = usePair()
  return <button class="btn next" disabled={!ok} onClick={onClick}>{pair === 'ceb' || pair === 'en' ? (last ? 'Now you try' : 'Next') : last ? tr('Now you try · Ikaw naman', 'Ikaw naman') : tr('Next · Susunod', 'Susunod')}</button>
}

/** "Find all the red ones": a sorting game. Touch every one that fits; a wrong touch just wiggles. */
export function FindAll({ say, items, onDone }: { say: Say; items: { key: string; el: JSX.Element; ok: boolean }[]; onDone: () => void }) {
  const pair = usePair()
  const focusMode = useLessonSession()?.focus
  const [found, setFound] = useState<string[]>([])
  const [wrong, setWrong] = useState('')
  const need = items.filter(i => i.ok).length
  const done = found.length === need
  return (
    <div class="stage">
      <Hear say={say} />
      <div class="em-sort">
        {items.map(it => (
          <button key={it.key + wrong} class={'em-pick' + (found.includes(it.key) ? ' on' : '') + (wrong === it.key ? ' wig' : '')} aria-pressed={found.includes(it.key)}
            onClick={() => {
              if (found.includes(it.key) || done) return
              if (it.ok) { const f = [...found, it.key]; setFound(f); setWrong(''); if (!focusMode) speakAll(pair === 'ceb' || pair === 'en' ? [['Good job!', 'en']] : [[f.length === need ? 'Magaling!' : 'Tama!', 'fil']]) }
              else { setWrong(it.key); if (!focusMode) speakAll(pair === 'ceb' || pair === 'en' ? [['Try again.', 'en']] : [['Subukan ulit.', 'fil']]) }
            }}>{it.el}</button>
        ))}
      </div>
      <p class="say">{found.length} / {need}</p>
      <NextBtn ok={done} last onClick={onDone} />
    </div>
  )
}

/** A plain round coin with its value: an invented look, not a copy of any real coin. */
export function Coin({ v, size }: { v: number; size?: number }) {
  return <span class={'em-coin c' + v} role="img" aria-label={`${v} piso`} style={size ? { width: size + 'px', height: size + 'px' } : undefined}><b>{v}</b><small>piso</small></span>
}
