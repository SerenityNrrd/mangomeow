import { useLessonSession } from './session'
import { useCopy } from '../Language'
// Two more ways to answer besides tapping a choice: say it, or type it.
// Saying is only offered when a grown-up has turned voice on (see lib/listen.ts) and the answer is something
// a child can say without being told it first (a number). Typing always works, with no signal.
import { useEffect, useRef, useState } from 'preact/hooks'
import { listen, matchNumber, matchWord, problemText, voiceOn, voicePrefs, warm } from '../lib/listen'
import type { Lang } from '../lib/voice'
import type { Item } from './parts'

/**
 * How an engine's questions can be answered besides tapping. `only`: typing is the way to answer, with no choices
 * to tap (spelling: picking the right spelling is a different skill). `draw`: the engine's `Act` is the way to answer
 * (tracing), with the choices kept for a child who skips it.
 */
export interface Input { say?: boolean; type?: 'number' | 'word'; only?: boolean; draw?: boolean }

export const Mic = () => <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" fill="currentColor" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" /></svg>
const Keys = () => <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5" stroke="currentColor" stroke-width="2" fill="none" /><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M8 14h8" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>

/** `open`: the typing box is shown from the start and can't be closed (tests with no choices). */
export function AnswerTools({ item, input, open, onAnswer }: { item: Item; input: Input; open?: boolean; onAnswer: (v: string | number) => void }) {
  const { tr } = useCopy()
  const say = !!input.say && voiceOn()
  // Math answers are said in the language the family chose; a word is said in its own language.
  const lang: Lang = typeof item.answer === 'number' ? voicePrefs().lang : item.data?.lang ?? 'en'
  const [listening, setListening] = useState(false)
  const [typing, setTyping] = useState(!!open)
  const [text, setText] = useState('')
  const [offer, setOffer] = useState<string | number | null>(null)
  const [msg, setMsg] = useState('')
  const stop = useRef<() => void>()
  const box = useRef<HTMLInputElement>(null)
  const paused = useLessonSession()?.paused
  useEffect(() => {
    if (paused && listening) { stop.current?.(); setListening(false) }
  }, [paused, listening])
  useEffect(() => { if (say) warm(lang); return () => stop.current?.() }, [])
  // The autofocus attribute only works on page load: a box that opens with the question takes the focus itself.
  useEffect(() => { if (typing) box.current?.focus() }, [typing])
  if (!say && !input.type) return null

  function hear() {
    if (listening) { stop.current?.(); setListening(false); return }
    setMsg(''); setOffer(null); setListening(true)
    stop.current = listen(lang, h => {
      setListening(false)
      if (!h.said.length) return setMsg(problemText(h.problem ?? 'silence', lang))
      const m = typeof item.answer === 'number' ? matchNumber(h.said, item.answer) : matchWord(h.said, item.answer, item.options.map(String))
      if (m.kind === 'right') onAnswer(item.answer)
      // Never mark a child wrong on what the phone thinks it heard: ask first.
      else if (m.kind === 'other') setOffer(m.value)
      else setMsg(tr('I did not catch that. Try again, or tap your answer.', 'Hindi ko narinig. Subukan muli o pindutin ang sagot mo.'))
    })
  }
  function submit(e: Event) {
    e.preventDefault()
    const v = text.trim().toLowerCase()
    if (!v) return
    // "4,352" and "4 352" are the same number.
    const n = Number(v.replace(/[,\s]/g, ''))
    if (input.type === 'number' && Number.isNaN(n)) return setMsg(tr('Type a number, like 12 or −3.5.', 'Mag-type ng numero, gaya ng 12 o −3.5.'))
    // 0.3 typed for an answer worked out as 0.1 + 0.2 is still right.
    onAnswer(input.type === 'number' ? (typeof item.answer === 'number' && Math.abs(n - item.answer) < 1e-9 ? item.answer : n) : v)
  }
  return (
    <div class="tools">
      {offer !== null ? (
        <div class="heard">
          <p>{tr('I heard', 'Narinig ko ang')} <b>{offer}</b>{tr('. Is that your answer?', '. Iyan ba ang sagot mo?')}</p>
          <div><button class="pill on" onClick={() => onAnswer(offer)}>{tr('Yes', 'Oo')}</button><button class="pill" onClick={() => setOffer(null)}>{tr('No, try again', 'Hindi, subukan muli')}</button></div>
        </div>
      ) : (
        <div class="toolrow">
          {say && <button class={'pill' + (listening ? ' live' : '')} aria-pressed={listening} onClick={hear}><Mic />{listening ? tr('Listening…', 'Nakikinig…') : tr('Say it', 'Sabihin')}</button>}
          {input.type && !open && <button class={'pill' + (typing ? ' on' : '')} aria-pressed={typing} onClick={() => setTyping(!typing)}><Keys />{tr('Type it', 'I-type')}</button>}
        </div>
      )}
      {typing && offer === null && (
        <form class="typed" onSubmit={submit}>
          <input ref={box} value={text} aria-label={tr('Type your answer', 'I-type ang sagot mo')} autoFocus autoComplete="off" autoCapitalize="off" spellcheck={false}
            inputMode={input.type === 'number' ? 'decimal' : 'text'} maxLength={input.type === 'number' ? 10 : 24}
            onInput={e => setText(input.type === 'number' ? e.currentTarget.value.replace(/[^\d.,\s-]/g, '') : e.currentTarget.value)} />
          <button class="btn" disabled={!text.trim()}>{tr('OK', 'Sige')}</button>
        </form>
      )}
      {msg && <p class="note" aria-live="polite">{msg}</p>}
    </div>
  )
}
