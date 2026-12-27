import { translation, usePair } from '../../Guide'
import { fill } from './talk'
import { useCopy } from '../../../Language'
// Shared pieces for the Grade 2 and 3 math engines: the question with its "Hear it" buttons,
// answer choices built from common mistakes, base-ten blocks, arrays, plates of things and fractions.
// Children this age can read, but many are still weak readers, so every question can be heard.
import type { ComponentChildren } from 'preact'
import { speakAll } from '../../../lib/speak'
import { Pic, shuffle } from '../../parts'
import type { Line, Part } from './talk'

export { pick } from '../../early/math/kit'

// Older packs store both languages in a single button label.
export function ActionLabel({ text }: { text: string }) {
  const { tr } = useCopy()
  return <>{tr(text, text.split(' · ')[1] ?? text)}</>
}

/** A small speaker, for the "Hear it" buttons. */
const Speaker = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" /></svg>
)

/** "Hear it" (English) and "Pakinggan" (Filipino) buttons for a line. */
export function Hear({ line, label }: { line: Line; label?: string }) {
  const { tr, lang } = useCopy()
  const pair = usePair()
  return (
    <div class="m23-hear">
      {(lang === 'en' || !line.hearFil) && <button class="pill" type="button" onClick={() => speakAll(line.hear)} aria-label={label ? tr(`Hear it: ${label}`, `Pakinggan ang ${label}`) : undefined}><Speaker /> {tr('Hear it', 'Pakinggan sa Ingles')}</button>}
      {(pair === 'default' || pair === 'fil') && line.hearFil && <button class="pill" type="button" lang="fil" onClick={() => speakAll(line.hearFil!)}><Speaker /> Pakinggan</button>}
    </div>
  )
}

/** The question: its words (English, then Filipino), the hear buttons, then whatever the engine draws. */
export function Q({ line, children, big }: { line: Line; children?: ComponentChildren; big?: string }) {
  const { tr, lang } = useCopy()
  const pair = usePair()
  return (
    <div class="m23-q">
      {pair === 'ceb' && line.templates?.map(({text,vals}) => {
        const template = translation(text)
        if (!template) return null
        const translated = Object.fromEntries(Object.entries(vals).map(([k,v]) => [k,typeof v === 'string' ? translation(v) ?? v : v]))
        const sentence = fill(template,translated,'en').text
        return /\{\w+\}/.test(sentence) ? null : <p lang="ceb">{sentence}</p>
      })}
      <p class="m23-ask" lang={line.fil ? lang : 'en'}>{tr(line.en, line.fil ?? line.en)}</p>
      {(pair === 'default' || pair === 'fil') && lang === 'en' && line.fil && <p class="m23-fil" lang="fil">{line.fil}</p>}
      <Hear line={line} />
      {children}
      {big && <div class="eq m23-eq">{big}</div>}
    </div>
  )
}

/** The right answer and two wrong ones taken from `wrong` (common mistakes first), in random order. */
export function choices<T extends string | number>(answer: T, wrong: T[], ok: (v: T) => boolean = () => true, k = 3): T[] {
  const out: T[] = [answer]
  for (const w of wrong) if (out.length < k && !out.includes(w) && ok(w)) out.push(w)
  return shuffle(out)
}

/** Near numbers to fall back on when the common mistakes run out. */
export const near = (n: number, step = 1) => shuffle([n + step, n - step, n + 2 * step, n - 2 * step])

export const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i)

const BROWN = '#6b3f12'

/** One thousand cube, a hundred flat, a ten rod, a one cube: base-ten blocks, drawn to scale with each other. */
export function Block({ place }: { place: 0 | 1 | 2 | 3 }) {
  const s = { stroke: BROWN, 'stroke-width': 1.2 }
  if (place === 3) {
    return (
      <svg class="m23-b3" viewBox="0 0 50 50" aria-hidden="true">
        <path d="M2 14 L14 2 L48 2 L36 14 Z" fill="#ffd77a" {...s} />
        <path d="M36 14 L48 2 L48 36 L36 48 Z" fill="#c98a2a" {...s} />
        <rect x="2" y="14" width="34" height="34" fill="#e8a64a" {...s} />
        {range(9).map(i => <path key={i} d={`M${2 + 3.4 * (i + 1)} 14 v34 M2 ${14 + 3.4 * (i + 1)} h34`} stroke={BROWN} stroke-width=".4" />)}
      </svg>
    )
  }
  if (place === 2) {
    return (
      <svg class="m23-b2" viewBox="0 0 42 42" aria-hidden="true">
        <rect x="1" y="1" width="40" height="40" fill="#ffc233" {...s} />
        {range(9).map(i => <path key={i} d={`M${1 + 4 * (i + 1)} 1 v40 M1 ${1 + 4 * (i + 1)} h40`} stroke={BROWN} stroke-width=".5" />)}
      </svg>
    )
  }
  if (place === 1) {
    return (
      <svg class="m23-b1" viewBox="0 0 6 42" aria-hidden="true">
        <rect x="1" y="1" width="4" height="40" fill="#6dc08b" {...s} />
        {range(9).map(i => <path key={i} d={`M1 ${1 + 4 * (i + 1)} h4`} stroke={BROWN} stroke-width=".5" />)}
      </svg>
    )
  }
  return <svg class="m23-b0" viewBox="0 0 6 6" aria-hidden="true"><rect x="1" y="1" width="4" height="4" fill="#f08a6c" {...s} /></svg>
}

const PLACE = ['ones', 'tens', 'hundreds', 'thousands']
const PLACE_FIL = ['Isahan', 'Sampuan', 'Sandaanan', 'Libuhan']
/** The digits of a number, ones first: 472 → [2, 7, 4]. */
export const digits = (n: number, places = 4) => range(places).map(p => Math.floor(n / 10 ** p) % 10)

/** Blocks for counts in each place, biggest first. `counts` is ones first, and a place may hold 10 or more (before trading). */
export function Blocks({ counts, gone }: { counts: number[]; gone?: number[] }) {
  const { tr } = useCopy()
  const label = counts.map((c, p) => (c ? `${c} ${tr(PLACE, PLACE_FIL)[p]}` : '')).filter(Boolean).reverse().join(', ') || tr('no blocks', 'walang bloke')
  return (
    <div class="m23-blocks" role="img" aria-label={label}>
      {[3, 2, 1, 0].filter(p => (counts[p] ?? 0) + (gone?.[p] ?? 0) > 0).map(p => (
        <span key={p} class={'m23-bg p' + p}>
          {range(counts[p] ?? 0).map(i => <Block key={i} place={p as 0 | 1 | 2 | 3} />)}
          {range(gone?.[p] ?? 0).map(i => <span key={'g' + i} class="m23-gone"><Block place={p as 0 | 1 | 2 | 3} /></span>)}
        </span>
      ))}
    </div>
  )
}

/** A place-value chart: thousands (if any), hundreds, tens, ones. `mark` colors one place. */
export function PlaceChart({ n, places, mark }: { n: number; places: number; mark?: number }) {
  const { tr } = useCopy()
  const d = digits(n, places)
  const head = tr(['Ones', 'Tens', 'Hundreds', 'Thousands'], PLACE_FIL)
  return (
    <table class="m23-chart">
      <thead><tr>{range(places).reverse().map(p => <th key={p} class={mark === p ? 'on' : ''}>{head[p]}</th>)}</tr></thead>
      <tbody><tr>{range(places).reverse().map(p => <td key={p} class={mark === p ? 'on' : ''}>{d[p]}</td>)}</tr></tbody>
    </table>
  )
}

/** A number with one digit colored (place 0 is the ones). */
export function MarkedNumber({ n, place }: { n: number; place: number }) {
  const { tr } = useCopy()
  const s = n.toLocaleString('en-US')
  const chars = s.split('')
  let p = String(n).length
  return (
    <div class="eq m23-num" aria-label={tr(`${s}, the ${PLACE[place].slice(0, -1)} digit marked`, `${s}, nakamarka ang tambilang sa ${PLACE_FIL[place]}`)}>
      {chars.map((c, i) => {
        if (c === ',') return <span key={i}>,</span>
        p--
        return <span key={i} class={p === place ? 'm23-mark' : ''}>{c}</span>
      })}
    </div>
  )
}

/** Rows of dots: an array. `hi` rows are colored (counted so far). */
export function Dots({ rows, cols, hi = 0, onRow }: { rows: number; cols: number; hi?: number; onRow?: (r: number) => void }) {
  const { tr } = useCopy()
  const size = cols > 8 || rows > 8 ? 14 : 20
  return (
    <div class="m23-array" role={onRow ? 'group' : 'img'} aria-label={tr(`${rows} rows of ${cols} dots`, `${rows} hanay na may tig-${cols} tuldok`)}>
      {range(rows).map(r => {
        const row = <span class="m23-row">{range(cols).map(c => <i key={c} class={r < hi ? 'on' : ''} style={{ width: size + 'px', height: size + 'px' }} />)}</span>
        return onRow ? <button key={r} type="button" class="m23-rowbtn" aria-label={tr(`Row ${r + 1}`, `Hanay ${r + 1}`)} onClick={() => onRow(r)}>{row}</button> : <span key={r}>{row}</span>
      })}
    </div>
  )
}

/** A thing to count (a picture from the packs) with its English and Filipino words. */
export interface Thing { en: string; fil: string; pic: string; one?: string }

/** Plates (or bags) with things on them: equal groups. */
export function Plates({ thing, groups, alt, bag, onTap }: { thing: Thing; groups: number[]; alt?: string; bag?: boolean; onTap?: (g: number) => void }) {
  const { tr } = useCopy()
  const size = Math.max(...groups, 1) > 6 ? 22 : 28
  return (
    <div class="m23-plates" role={onTap ? 'group' : 'img'} aria-label={alt ?? groups.join(', ')}>
      {groups.map((g, i) => {
        const inner = range(g).map(j => <Pic key={j} name={thing.pic} alt="" size={size} />)
        return onTap
          ? <button key={i} type="button" class={'m23-plate' + (bag ? ' bag' : '')} aria-label={tr(`Group ${i + 1}: ${g}`, `Pangkat ${i + 1}, ${g}`)} onClick={() => onTap(i)}>{inner}</button>
          : <span key={i} class={'m23-plate' + (bag ? ' bag' : '')}>{inner}</span>
      })}
    </div>
  )
}

/** A loose pile of things (before they are shared). */
export function Pile({ thing, n, crossed = 0 }: { thing: Thing; n: number; crossed?: number }) {
  const { tr } = useCopy()
  const size = n > 24 ? 20 : n > 12 ? 24 : 30
  return (
    <div class="m23-pile" role="img" aria-label={`${n} ${tr(thing.en, thing.fil)}`}>
      {range(n).map(i => <span key={i} class={i >= n - crossed ? 'x' : ''}><Pic name={thing.pic} alt="" size={size} /></span>)}
    </div>
  )
}

/** A fraction written the school way, top over bottom. */
export function Frac({ n, d, big }: { n: number | string; d: number | string; big?: boolean }) {
  const { tr } = useCopy()
  return <span class={'m23-frac' + (big ? ' big' : '')} aria-label={tr(`${n} over ${d}`, `${n} sa ${d} na bahagi`)}><b>{n}</b><b>{d}</b></span>
}

/** "3/4" or "Same" as an answer choice: fractions drawn top over bottom. */
export function FracText({ v }: { v: string | number }) {
  const m = String(v).match(/^(\d+)\/(\d+)$/)
  return m ? <Frac n={m[1]} d={m[2]} /> : <>{v}</>
}

/** A strip cut into `d` equal parts with `n` shaded: the fraction bar. Strips of the same `w` line up, so they can be compared. */
export function Strip({ n, d, w = 240, label, onTap }: { n: number; d: number; w?: number; label?: string; onTap?: (i: number) => void }) {
  const { tr } = useCopy()
  return (
    <div class="m23-stripw" role={onTap ? undefined : 'img'} aria-label={onTap ? undefined : tr(`${n} of ${d} equal parts shaded`, `Kinulayan ang ${n} sa ${d} na magkakapantay na bahagi`)}>
      <div class="m23-strip" style={{ width: w + 'px' }}>
        {range(d).map(i => onTap
          ? <button key={i} type="button" class={i < n ? 'on' : ''} aria-label={tr(`Part ${i + 1} of ${d}`, `Bahagi ${i + 1} sa ${d}`)} aria-pressed={i < n} onClick={() => onTap(i)} />
          : <i key={i} class={i < n ? 'on' : ''} />)}
      </div>
      {label !== undefined && <small aria-hidden={onTap ? undefined : 'true'}>{label}</small>}
    </div>
  )
}

export const say = (parts: Part[]) => speakAll(parts)
