import { useLessonSession } from './session'
import { useCopy } from '../Language'
// Tracing letters and numerals ('trace'): watch how it is written, then trace it with a finger, stylus or mouse
// over a faint guide on writing lines. The check (lib/trace.ts) is rough and kind: near the guide, all of it,
// roughly in the right order and direction. A child who can't trace can skip to tapping the right one instead.
// The same strokes draw the printed tracing pages (TraceRow, used by the worksheets).
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { AnswerSignal } from '../HelperReactions'
import { useHelperFeedback } from '../Helpers'
import { speak, speakAll } from '../lib/speak'
import { glyph, marks, pathD, placed, type Pt } from '../lib/strokes'
import { checkTrace } from '../lib/trace'
import { formName, isNumeral, pickAsk, tipLang, traceAsk, traceForms, TRACE_TIPS, type TraceContent } from '../lib/writing'
import type { Lang } from '../lib/voice'
import { fresh, shuffle, type Engine, type Item, type Mode } from './parts'
import { HearBtn, useSay } from './early/read/common'
import './trace.css'

const TAIL = 145
const hasTail = (maxY: number) => maxY > 105
const other = (l: Lang): Lang => (l === 'en' ? 'fil' : 'en')
const sameKind = (a: string, b: string) => isNumeral(a) === isNumeral(b) && (a === a.toLowerCase()) === (b === b.toLowerCase())

/** The writing lines: top, dashed middle, base, and a faint tail line when a letter goes below. */
function Lines({ x0, x1, tail }: { x0: number; x1: number; tail?: boolean }) {
  return (
    <g class="tr-lines" aria-hidden="true">
      <line class="top" x1={x0} x2={x1} y1={0} y2={0} />
      <line class="mid" x1={x0} x2={x1} y1={50} y2={50} />
      <line class="base" x1={x0} x2={x1} y1={100} y2={100} />
      {tail && <line class="tail" x1={x0} x2={x1} y1={TAIL} y2={TAIL} />}
    </g>
  )
}

/** Stroke numbers in circles, small arrows for the direction, and a dot where each stroke starts. `next`: the stroke to do now. */
function Marks({ strokes, next, small }: { strokes: Pt[][]; next?: number; small?: boolean }) {
  const r = small ? 8.5 : 9.5
  return (
    <g class="tr-marks" aria-hidden="true">
      {marks(strokes).map((m, i) => (
        <g key={i} class={next === undefined ? '' : i === next ? 'now' : i < next ? 'did' : ''}>
          {m.arrow && <path class="arrow" d="M-5 -5.5 L4 0 L-5 5.5" transform={`translate(${m.arrow.at[0].toFixed(1)} ${m.arrow.at[1].toFixed(1)}) rotate(${((m.arrow.angle * 180) / Math.PI).toFixed(0)})`} />}
          <circle class="start" cx={m.start[0]} cy={m.start[1]} r={small ? 3.6 : 5} />
          <circle class="num" cx={m.label[0]} cy={m.label[1]} r={r} />
          <text x={m.label[0]} y={m.label[1]} dy="0.36em" text-anchor="middle">{m.n}</text>
        </g>
      ))}
    </g>
  )
}

/** The strokes drawing themselves one after another. With "Stop motion" on, CSS shows them at once, still. */
function Demo({ strokes }: { strokes: Pt[][] }) {
  return <g class="tr-demo" aria-hidden="true">{strokes.map((s, i) => <path key={i} d={pathD(s)} pathLength={1} style={{ animationDelay: `${i * 1.1}s` }} />)}</g>
}

interface Frame { x: number; y: number; w: number; h: number; strokes: Pt[][]; tail: boolean }
/** A glyph centred in a box with room for the lines, the numbers and the tail. */
function frame(text: string): Frame | null {
  const g = glyph(text)
  if (!g) return null
  const gw = g.maxX - g.minX
  const w = Math.max(gw + 76, 176)
  const tail = hasTail(g.maxY)
  const y = Math.min(-30, g.minY - 30), bottom = tail ? TAIL + 14 : 124
  return { x: 0, y, w, h: bottom - y, strokes: placed(g, (w - gw) / 2), tail }
}

/** The big guide used in the app: a pale path to stay on, its middle dashed, numbers and arrows. */
function Guide({ f, next, demo }: { f: Frame; next?: number; demo?: number }) {
  return (
    <svg class="tr-guide" viewBox={`${f.x} ${f.y} ${f.w} ${f.h}`} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <Lines x0={f.x} x1={f.x + f.w} tail={f.tail} />
      {f.strokes.map((s, i) => <path key={'t' + i} class="tr-track" d={pathD(s)} />)}
      {f.strokes.map((s, i) => <path key={'c' + i} class="tr-center" d={pathD(s)} />)}
      {demo ? <Demo key={demo} strokes={f.strokes} /> : null}
      <Marks strokes={f.strokes} next={next} />
    </svg>
  )
}

/**
 * The tracing board: the guide with a canvas over it for the child's ink. Checks when the child has drawn as many
 * strokes as the letter has (after a short pause), or when they press "Done". Practice never runs out of tries;
 * in a check or test, the third try counts. A right shape in the wrong order passes on the third try too.
 */
export function TraceAct({ item, mode, done, onAnswer, onSkip, sayTip, silent }: { item: Item; mode: Mode; done: boolean; onAnswer: (v: string | number) => void; onSkip: () => void; sayTip?: (text: string, lang: Lang) => void; silent?: boolean }) {
  const { lang, tr } = useCopy()
  const feedback = useHelperFeedback()
  const session = useLessonSession()
  const g: string = item.data.g
  const tl: Lang = tr(item.data.tip, 'fil')
  const tips = TRACE_TIPS[tl]
  const [f] = useState(() => frame(g)!)
  const cv = useRef<HTMLCanvasElement>(null)
  const ink = useRef<Pt[][]>([])
  const live = useRef<number | null>(null)
  const stale = useRef(false)
  const timer = useRef<number>()
  useLayoutEffect(() => { if (session?.paused) clearTimeout(timer.current) }, [session?.paused])
  const [strokes, setStrokes] = useState(0)
  const [tries, setTries] = useState(0)
  const reactToAnswer = useContext(AnswerSignal)
  const [msg, setMsg] = useState<'' | 'start' | 'more' | 'stay'>('')
  const [demo, setDemo] = useState(0)
  const graded = mode !== 'practice'

  // Practice shows how it is written first (all at once, still, when motion is off).
  useEffect(() => { if (mode === 'practice') setDemo(1); return () => clearTimeout(timer.current) }, [])

  function paint() {
    const c = cv.current
    if (!c) return
    const r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr)
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H }
    const ctx = c.getContext('2d')
    if (!ctx || !W) return
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, W, H)
    const k = W / f.w
    ctx.setTransform(k, 0, 0, k, -f.x * k, -f.y * k)
    ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.strokeStyle = getComputedStyle(c).color
    ctx.globalAlpha = stale.current ? 0.35 : 1
    for (const s of ink.current) {
      ctx.beginPath()
      s.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      if (s.length === 1) ctx.lineTo(s[0][0] + 0.1, s[0][1])
      ctx.stroke()
    }
  }
  useLayoutEffect(() => {
    paint()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(paint) : null
    if (cv.current) ro?.observe(cv.current)
    return () => ro?.disconnect()
  }, [])

  const at = (e: PointerEvent): Pt => {
    const r = cv.current!.getBoundingClientRect()
    return [f.x + ((e.clientX - r.left) / r.width) * f.w, f.y + ((e.clientY - r.top) / r.height) * f.h]
  }
  function clear() { ink.current = []; stale.current = false; setStrokes(0); setMsg(''); paint() }

  function check() {
    clearTimeout(timer.current)
    if (done || !ink.current.length) return
    const n = tries + 1
    const res = checkTrace(f.strokes, ink.current, n >= 3 ? 1.25 : 1)
    if (res.verdict === 'ok' || (res.verdict === 'order' && n >= 3)) { setMsg(''); onAnswer(item.answer); return }
    setTries(n)
    stale.current = true
    paint()
    if (graded && n >= 3) { setMsg(''); onAnswer(''); return }
    if (!session?.focus) reactToAnswer(false)
    const reason = res.verdict === 'order' ? 'start' : res.verdict === 'short' ? 'more' : 'stay'
    const tip = tips[reason]
    setMsg(reason)
    if (!silent) {
      if (feedback) speakAll([feedback.encourage, [tip, tl]])
      else if (sayTip) sayTip(tip, tl)
      else if (session?.focus) speak(tip, tl)
      else speakAll([[tr('Try again.', 'Subukan ulit.'), lang], [tip, tl]])
    }
    // Show the strokes again after a wrong start, so the order can be seen.
    if (res.verdict === 'order' || n >= 2) setDemo(d => d + 1)
  }

  function down(e: PointerEvent) {
    if (done || live.current !== null) return
    e.preventDefault()
    clearTimeout(timer.current)
    if (stale.current) { ink.current = []; stale.current = false; setMsg('') }
    setDemo(0)
    live.current = e.pointerId
    try { cv.current?.setPointerCapture(e.pointerId) } catch { /* old browsers */ }
    ink.current = [...ink.current, [at(e)]]
    setStrokes(ink.current.length)
    paint()
  }
  function move(e: PointerEvent) {
    if (live.current !== e.pointerId) return
    e.preventDefault()
    const s = ink.current[ink.current.length - 1]
    const events = (e as PointerEvent & { getCoalescedEvents?: () => PointerEvent[] }).getCoalescedEvents?.() ?? [e]
    for (const ev of events.length ? events : [e]) {
      const p = at(ev), last = s[s.length - 1]
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) >= 1) s.push(p)
    }
    paint()
  }
  function up(e: PointerEvent) {
    if (live.current !== e.pointerId) return
    live.current = null
    // Enough strokes for this letter: check after a short pause, unless the child carries on.
    if (ink.current.length >= f.strokes.length) timer.current = window.setTimeout(check, 700)
  }

  const label = formName(g, tl)
  return (
    <div class="tr-act">
      <div class={'tr-board' + (done ? ' done' : '')} style={{ width: `min(100%, calc(min(46vh, 330px) * ${(f.w / f.h).toFixed(3)}))`, aspectRatio: `${f.w} / ${f.h}` }}>
        <Guide f={f} next={done ? undefined : Math.min(strokes, f.strokes.length - 1)} demo={demo} />
        <canvas ref={cv} class="tr-ink" role="img"
          aria-label={tl === 'fil' ? `Bakasan ang ${label}. Gamitin ang daliri, stylus o mouse, mula sa tuldok na may 1.` : `Tracing area for ${label}. Draw with a finger, stylus or mouse, from the dot numbered 1.`}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      </div>
      {!done && (
        <>
          <div class="tr-tools">
            <button class="btn alt" onClick={() => { setDemo(d => d + 1); if (!silent) (sayTip ?? speak)(tips.start, tl) }}>{tl === 'fil' ? 'Panoorin' : 'Watch'}</button>
            <button class="btn alt" disabled={!strokes} onClick={clear}>{tl === 'fil' ? 'Burahin' : 'Clear'}</button>
            <button class="btn" disabled={!strokes} onClick={check}>{tl === 'fil' ? 'Tapos na' : 'Done'}</button>
          </div>
          <p class="note tr-msg" aria-live="polite">{msg && <>{feedback && feedback.encourage.text + ' '}{tips[msg]}</>}</p>
          <button class={'linkbtn tr-skip' + (tries >= 2 ? ' show' : '')} onClick={onSkip}>
            {tl === 'fil' ? `Hindi makabakas? Piliin na lang ang ${g}.` : `Can't trace? Pick the ${isNumeral(g) ? 'number' : 'letter'} instead.`}
          </button>
        </>
      )}
    </div>
  )
}

function TraceAsk({ item, picking }: { item: Item; picking?: boolean }) {
  const { lang: ui } = useCopy()
  // After "Can't trace?", the child picks the form from the choices, so the heading and voice say "Find", not "Trace".
  const ask: [string, Lang] = picking ? item.data.pick : item.data.ask
  const tl: Lang = item.data.tip
  const g: string = item.data.g
  useSay(() => [ask], item.key + (picking ? ':pick' : ''))
  const title = (l: Lang) => picking
    ? (l === 'fil' ? `Hanapin ang ${formName(g, 'fil')}` : `Find the ${formName(g, 'en')}`)
    : (l === 'fil' ? `Isulat ang ${formName(g, 'fil')}` : `Trace the ${formName(g, 'en')}`)
  return (
    <>
      <h3>{title(ui === 'fil' ? ui : tl)}</h3>
      {ui === 'en' && <p class="note">{title(other(tl))}</p>}
      <HearBtn say={() => [ask]} lang={tl} />
    </>
  )
}

/** Learn: tap a letter to watch it being written, stroke by stroke, with its numbers and arrows. */
function TraceLearn({ content: c, focus, onDone }: { content: TraceContent; focus?: Item; onDone: () => void }) {
  const { lang: ui } = useCopy()
  const forms = traceForms(c)
  const tl = ui === 'fil' ? ui : tipLang(c)
  const tips = TRACE_TIPS[tl]
  const [at, setAt] = useState<string>(() => (focus?.answer as string) ?? forms[0])
  const [seen, setSeen] = useState<string[]>([])
  const [demo, setDemo] = useState(1)
  useSay(() => [[tips.learn, tl]], 0)
  const need = Math.min(3, forms.length)
  const f = frame(at)
  function show(g: string) {
    setAt(g); setDemo(d => d + 1)
    speakAll([traceAsk(g, c), [tips.watch, tl]])
    if (!seen.includes(g)) setSeen([...seen, g])
  }
  return (
    <div class="stage">
      <h3>{tips.learn}</h3>
      {ui === 'en' && <p class="note">{TRACE_TIPS[other(tl)].learn}</p>}
      {f && <div class="tr-board learn" style={{ width: `min(100%, calc(min(34vh, 260px) * ${(f.w / f.h).toFixed(3)}))`, aspectRatio: `${f.w} / ${f.h}` }}><Guide f={f} demo={demo} /></div>}
      <button class="btn alt" onClick={() => show(at)}>{tl === 'fil' ? 'Panoorin ulit' : 'Watch again'}</button>
      <div class="tr-picker">
        {forms.map(g => (
          <button key={g} aria-label={formName(g, ui)} aria-pressed={g === at}
            class={(seen.includes(g) ? 'h' : '') + (focus?.answer === g && !seen.includes(g) ? ' er-focus' : '')} onClick={() => show(g)}>
            <span class="tr-let">{g}</span>
          </button>
        ))}
      </div>
      <p class="note">{Math.min(seen.length, need)} / {need}</p>
      <button class="btn next" disabled={seen.length < need} onClick={onDone}>{tl === 'fil' ? 'Ikaw naman' : 'Now you try'}</button>
    </div>
  )
}

/** A writing box on the lines, for the paper test: the grown-up says a letter, the child writes it. */
function WriteBox() {
  return (
    <svg class="tr-box" viewBox="0 -30 200 156" aria-hidden="true">
      <rect x="2" y="-26" width="196" height="148" rx="10" class="box" />
      <Lines x0={10} x1={190} />
    </svg>
  )
}

export const traceEngine: Engine = {
  items(skill, c: TraceContent, n) {
    const forms = traceForms(c)
    return fresh(n, () => {
      const g = forms[Math.floor(Math.random() * forms.length)]
      const pool = shuffle(forms.filter(o => o !== g && sameKind(o, g))).slice(0, 2)
      return { skill: skill.id, key: g, options: shuffle([g, ...pool]), answer: g, data: { g, ask: traceAsk(g, c), pick: pickAsk(g, c), lang: c.lang, tip: tipLang(c) } }
    })
  },
  Ask: TraceAsk,
  // A child who skipped tracing is picking from the choices, so the tracing tip (green dot, arrows) no longer fits.
  hint: (it, picking, ui) => {
    const tl: Lang = ui === 'fil' ? ui : it.data.tip
    if (!picking) return TRACE_TIPS[tl].start
    return tl === 'fil' ? `Tingnan ulit, saka hanapin ang ${formName(it.data.g, 'fil')}.` : `Look again, then find the ${formName(it.data.g, 'en')}.`
  },
  text: it => `Trace ${it.answer}`,
  sheet: { how: 'A grown-up says each letter or number from the answer key. The child writes it in the box. Sasabihin ng nakatatanda ang titik o bilang; isusulat ito ng bata sa kahon.', blank: false, form: 'trace' },
  input: () => ({ draw: true }),
  option: v => <span class="tr-let">{v}</span>,
  print: () => <WriteBox />,
  Act: TraceAct,
  Learn: TraceLearn,
}

/** Row width on paper, in glyph units: about 18 cm when printed, so letters stand about 2 cm tall. */
const ROW = 900

/**
 * One printed tracing row on writing lines: the letter with its stroke numbers and arrows, dotted copies to trace
 * (each with a dot where every stroke starts), then empty boxes to write it alone.
 */
export function TraceRow({ text, boxes = 2 }: { text: string; boxes?: number }) {
  const { lang, tr } = useCopy()
  const g = glyph(text)
  if (!g) return null
  const gw = g.maxX - g.minX
  // As many dotted copies as fit (2 to 5), then the slots stretch to fill the line.
  const copies = Math.max(2, Math.min(5, Math.floor((ROW - 24) / Math.max(gw + 38, 88)) - 1 - boxes))
  const slot = (ROW - 24) / (1 + copies + boxes)
  const tail = hasTail(g.maxY)
  const top = Math.min(-32, g.minY - 28), bottom = tail ? TAIL + 12 : 118
  const at = (k: number) => 12 + k * slot + (slot - gw) / 2
  const model = placed(g, at(0))
  const name = formName(text, lang)
  return (
    <svg class="tr-row" viewBox={`0 ${top} ${ROW} ${bottom - top}`} role="img" aria-label={tr(`${name}: one to look at, ${copies} to trace, ${boxes} boxes to write it alone`, `${name}, isang halimbawa, ${copies} na babakasin, ${boxes} kahon para isulat nang mag-isa`)}>
      <Lines x0={0} x1={ROW} tail={tail} />
      {model.map((s, i) => <path key={'m' + i} class="tr-model" d={pathD(s)} />)}
      <Marks strokes={model} small />
      <line class="tr-sep" x1={12 + slot} x2={12 + slot} y1={top + 4} y2={bottom - 4} />
      {Array.from({ length: copies }, (_, k) => {
        const p = placed(g, at(k + 1))
        return (
          <g key={'c' + k}>
            {p.map((s, i) => <path key={i} class="tr-dots" d={pathD(s)} />)}
            {p.map((s, i) => <circle key={'s' + i} class="tr-startdot" cx={s[0][0]} cy={s[0][1]} r={3.4} />)}
          </g>
        )
      })}
      {Array.from({ length: boxes }, (_, k) => {
        const x = 12 + (1 + copies + k) * slot
        return <rect key={'b' + k} class="tr-empty" x={x + 5} y={top + 6} width={slot - 10} height={bottom - top - 12} rx={8} />
      })}
    </svg>
  )
}
