// Read aloud: the child sees a word, reads it, and the phone listens. Practice only: nothing here changes a score,
// because phones mishear young voices and accents, and a wrong "wrong" would be unfair.
// A child can ask for help with a word (hear it, then read it), or skip one, but skips are few so they keep trying.
import { useEffect, useRef, useState } from 'preact/hooks'
import { HelperResult } from '../Helpers'
import { useHelperAnswer } from '../HelperReactions'
import { listen, matchWord, problemText, warm } from '../lib/listen'
import type { Skill } from '../lib/skills'
import { speak } from '../lib/speak'
import { pantig, type Lang } from '../lib/voice'
import { Mic } from './Answer'
import { LessonBar, shuffle } from './parts'

const WORDS = 8
/** Skips allowed in one round. Too much skipping means not trying. */
const SKIPS = 2

type How = 'alone' | 'helped' | 'skipped' | 'practice'
type Step = 'read' | 'listening' | 'right' | 'shown'

export function ReadAloud(p: { skill: Skill; content: any; onExit: () => void }) {
  const [round, setRound] = useState(0)
  return <Reader key={round} {...p} onAgain={() => setRound(round + 1)} />
}

function Reader({ skill, content, onExit, onAgain }: { skill: Skill; content: any; onExit: () => void; onAgain: () => void }) {
  const lang: Lang = content.lang === 'fil' ? 'fil' : 'en'
  const all: string[] = content.words
  const [words] = useState(() => shuffle(all).slice(0, WORDS))
  const [i, setI] = useState(0)
  const reactToAnswer = useHelperAnswer(i)
  const [step, setStep] = useState<Step>('read')
  const [tries, setTries] = useState(0)
  const [helped, setHelped] = useState(false)
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState<How[]>([])
  const stop = useRef<() => void>()
  useEffect(() => { warm(lang); return () => stop.current?.() }, [])
  const word = words[i]
  const skipsLeft = SKIPS - done.filter(d => d === 'skipped').length
  const parts = lang === 'fil' ? pantig(word).join(' · ') : ''

  function next(how: How) {
    stop.current?.()
    setDone([...done, how]); setI(i + 1); setStep('read'); setTries(0); setHelped(false); setMsg('')
  }
  function hear() {
    if (step === 'listening') { stop.current?.(); setStep('read'); return }
    setMsg(''); setStep('listening')
    stop.current = listen(lang, h => {
      if (!h.said.length) { setStep('read'); return setMsg(problemText(h.problem ?? 'silence', lang, 'For now, read the word to a grown-up.')) }
      const m = matchWord(h.said, word, all)
      reactToAnswer(m.kind === 'right')
      if (m.kind === 'right') { setStep('right'); return setMsg('') }
      const heard = m.kind === 'other' ? `I heard "${m.value}".` : m.heard ? `I heard "${m.heard}".` : ''
      if (tries === 0) { setTries(1); setStep('read'); setMsg(`${heard} Look at each letter and try once more.`) }
      // Two honest tries: say the word for them and move on. It comes back in another round.
      else { setStep('shown'); setMsg(heard); speak(word, lang) }
    })
  }
  function help() {
    stop.current?.()
    setHelped(true); setStep('read'); setMsg(lang === 'fil' ? 'Pakinggan, tapos basahin mo. Listen, then you read it.' : 'Listen, then you read it.')
    speak(word, lang)
  }

  if (i >= words.length) {
    const count = (h: How) => done.filter(d => d === h).length
    const again = words.filter((_, k) => done[k] !== 'alone')
    return (
      <>
        <LessonBar step={1} of={1} onExit={onExit} />
        <div class="les"><div class="stage done">
          <HelperResult />
          <h3>{count('alone') === words.length ? 'You read them all! Magaling!' : 'Good reading!'}</h3>
          <div class="eq">{count('alone')} / {words.length}</div>
          <p>Read by yourself: {count('alone')}. With help: {count('helped')}. Skipped: {count('skipped')}.</p>
          {again.length > 0 && (
            <>
              <p>Tap a word to hear it, then read it to a grown-up:</p>
              <div class="againwords">{again.map(w => <button key={w} class="pill" onClick={() => speak(w, lang)}>{w}</button>)}</div>
            </>
          )}
          <p class="note">This is practice. It does not change your score.</p>
          <div class="btns next">
            <button class="btn" onClick={onAgain}>Read more words</button>
            <button class="btn alt" onClick={onExit}>Back to my road</button>
          </div>
        </div></div>
      </>
    )
  }
  return (
    <>
      <LessonBar step={i} of={words.length} onExit={onExit} label={`Read aloud ${i + 1}/${words.length}`} />
      <div class="les"><div class="stage">
        <h3>{lang === 'fil' ? 'Basahin nang malakas.' : 'Read this word out loud.'}</h3>
        <p>{lang === 'fil' ? 'Read this word out loud.' : 'Basahin nang malakas.'}</p>
        <div class={'bigword' + (step === 'right' ? ' ok' : '')}>{word}</div>
        {parts && (helped || step === 'shown') && <p class="sounds">{parts}</p>}
        {step === 'right' ? (
          <>
            <p class="say" aria-live="polite">{helped ? 'Yes! You read it.' : 'Tama! I heard you.'}</p>
            <button class="btn next" onClick={() => next(helped ? 'helped' : 'alone')}>Next</button>
          </>
        ) : step === 'shown' ? (
          <>
            <p class="say" aria-live="polite">This word is “{word}”. Say it with me.</p>
            {msg && <p class="note">{msg}</p>}
            <button class="btn alt hear" onClick={() => speak(word, lang)}>Hear it again</button>
            <button class="btn next" onClick={() => next('practice')}>Next</button>
            <button class="linkbtn" onClick={() => next(helped ? 'helped' : 'alone')}>I read it right</button>
          </>
        ) : (
          <>
            <button class={'micbtn' + (step === 'listening' ? ' live' : '')} aria-pressed={step === 'listening'} onClick={hear}>
              <Mic /><span>{step === 'listening' ? 'Listening…' : 'Tap, then read'}</span>
            </button>
            <p class="say" aria-live="polite">{msg}</p>
            <div class="toolrow">
              <button class="pill" onClick={help}>Help me with this word</button>
              <button class="pill" disabled={skipsLeft <= 0} onClick={() => next('skipped')}>{skipsLeft > 0 ? `Skip (${skipsLeft} left)` : 'No skips left'}</button>
            </div>
            {skipsLeft <= 0 && <p class="note">Give it a try. You can ask for help with the word.</p>}
          </>
        )}
      </div></div>
    </>
  )
}
