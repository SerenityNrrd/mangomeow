import { useLessonSession } from './session'
import { useCopy } from '../Language'
// Read aloud: the child sees a word, reads it, and the phone listens. Practice only: nothing here changes a score,
// because phones mishear young voices and accents, and a wrong "wrong" would be unfair.
// A child can ask for help with a word (hear it, then read it), or skip one, but skips are few so they keep trying.
import { useEffect, useRef, useState } from 'preact/hooks'
import { HelperResult, useHelperFeedback } from '../Helpers'
import { useHelperAnswer } from '../HelperReactions'
import { listen, matchWord, problemText, warm } from '../lib/listen'
import type { Skill } from '../lib/skills'
import { speak, speakAll, stopSpeaking } from '../lib/speak'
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
  const { tr } = useCopy()
  const lang: Lang = content.lang === 'fil' ? 'fil' : 'en'
  const all: string[] = content.words
  const [words] = useState(() => shuffle(all).slice(0, WORDS))
  const [i, setI] = useState(0)
  const reactToAnswer = useHelperAnswer(i)
  const feedback = useHelperFeedback()
  const session = useLessonSession()
  const [step, setStep] = useState<Step>('read')
  const [tries, setTries] = useState(0)
  const [helped, setHelped] = useState(false)
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState<How[]>([])
  const stop = useRef<() => void>()
  useEffect(() => {
    if (session?.paused && step === 'listening') { stop.current?.(); setStep('read') }
  }, [session?.paused, step])
  useEffect(() => { warm(lang); return () => stop.current?.() }, [])
  const word = words[i]
  const skipsLeft = SKIPS - done.filter(d => d === 'skipped').length
  const parts = lang === 'fil' ? pantig(word).join(' · ') : ''

  function next(how: How) {
    stopSpeaking()
    stop.current?.()
    setDone([...done, how]); setI(i + 1); setStep('read'); setTries(0); setHelped(false); setMsg('')
  }
  function hear() {
    stopSpeaking()
    if (step === 'listening') { stop.current?.(); setStep('read'); return }
    setMsg(''); setStep('listening')
    stop.current = listen(lang, h => {
      if (!h.said.length) { setStep('read'); return setMsg(problemText(h.problem ?? 'silence', lang, tr('For now, read the word to a grown-up.', 'Sa ngayon, basahin ang salita sa nakatatanda.'))) }
      const m = matchWord(h.said, word, all)
      if (!session?.focus) reactToAnswer(m.kind === 'right')
      if (feedback && (m.kind === 'right' || tries === 0)) speakAll([m.kind === 'right' ? feedback.cheer : feedback.encourage])
      if (m.kind === 'right') { setStep('right'); return setMsg('') }
      const heard = m.kind === 'other' ? tr(`I heard "${m.value}".`, `Narinig ko ang “${m.value}”.`) : m.heard ? tr(`I heard "${m.heard}".`, `Narinig ko ang “${m.heard}”.`) : ''
      if (tries === 0) {
        setTries(1); setStep('read')
        setMsg(feedback ? [heard, feedback.encourage.text, tr('Look at each letter.', 'Tingnan ang bawat titik.')].join(' ')
          : tr(`${heard} Look at each letter and try once more.`, `${heard} Tingnan ang bawat titik at subukan muli.`))
      }
      // Two honest tries: say the word for them and move on. It comes back in another round.
      else { setStep('shown'); setMsg(heard); speak(word, lang) }
    })
  }
  function help() {
    stop.current?.()
    setHelped(true); setStep('read'); setMsg(lang === 'fil' ? tr('Pakinggan, tapos basahin mo. Listen, then you read it.', 'Pakinggan, saka basahin mo.') : tr('Listen, then you read it.', 'Pakinggan, saka basahin mo.'))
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
          <h3>{count('alone') === words.length ? tr('You read them all! Magaling!', 'Nabasa mo lahat! Magaling!') : tr('Good reading!', 'Magaling kang magbasa!')}</h3>
          <div class="eq">{count('alone')} / {words.length}</div>
          <p>{tr('Read by yourself:', 'Nabasa nang mag-isa')} {count('alone')}{tr('. With help:', '. May tulong')} {count('helped')}{tr('. Skipped:', '. Nilaktawan')} {count('skipped')}.</p>
          {again.length > 0 && (
            <>
              <p>{tr('Tap a word to hear it, then read it to a grown-up:', 'Pindutin ang salita para marinig ito, saka basahin sa nakatatanda.')}</p>
              <div class="againwords">{again.map(w => <button key={w} class="pill" onClick={() => speak(w, lang)}>{w}</button>)}</div>
            </>
          )}
          <p class="note">{tr('This is practice. It does not change your score.', 'Pagsasanay lang ito. Hindi magbabago ang marka mo.')}</p>
          <div class="btns next">
            <button class="btn" onClick={onAgain}>{tr('Read more words', 'Magbasa pa')}</button>
            <button class="btn alt" onClick={onExit}>{tr('Back to my road', 'Bumalik sa mga aralin ko')}</button>
          </div>
        </div></div>
      </>
    )
  }
  return (
    <>
      <LessonBar step={i} of={words.length} onExit={onExit} label={tr(`Read aloud ${i + 1}/${words.length}`, `Pagbasa nang malakas ${i + 1}/${words.length}`)} />
      <div class="les"><div class="stage">
        <h3>{lang === 'fil' ? 'Basahin nang malakas.' : tr('Read this word out loud.', 'Basahin nang malakas ang salitang ito.')}</h3>
        <p>{lang === 'fil' ? tr('Read this word out loud.', 'Basahin nang malakas ang salitang ito.') : 'Basahin nang malakas.'}</p>
        <div class={'bigword' + (step === 'right' ? ' ok' : '')}>{word}</div>
        {parts && (helped || step === 'shown') && <p class="sounds">{parts}</p>}
        {step === 'right' ? (
          <>
            <p class="say" aria-live="polite">{feedback?.cheer.text ?? (helped ? tr('Yes! You read it.', 'Oo! Nabasa mo!') : tr('Tama! I heard you.', 'Tama! Narinig kita.'))}</p>
            <button class="btn next" onClick={() => next(helped ? 'helped' : 'alone')}>{tr('Next', 'Susunod')}</button>
          </>
        ) : step === 'shown' ? (
          <>
            <p class="say" aria-live="polite">{tr('This word is “', 'Ang salitang ito ay “')}{word}{tr('”. Say it with me.', '”. Sabihin natin nang sabay.')}</p>
            {msg && <p class="note">{msg}</p>}
            <button class="btn alt hear" onClick={() => speak(word, lang)}>{tr('Hear it again', 'Pakinggan muli')}</button>
            <button class="btn next" onClick={() => next('practice')}>{tr('Next', 'Susunod')}</button>
            <button class="linkbtn" onClick={() => next(helped ? 'helped' : 'alone')}>{tr('I read it right', 'Nabasa ko nang tama')}</button>
          </>
        ) : (
          <>
            <button class={'micbtn' + (step === 'listening' ? ' live' : '')} aria-pressed={step === 'listening'} onClick={hear}>
              <Mic /><span>{step === 'listening' ? tr('Listening…', 'Nakikinig…') : tr('Tap, then read', 'Pindutin at basahin')}</span>
            </button>
            <p class="say" aria-live="polite">{msg}</p>
            <div class="toolrow">
              <button class="pill" onClick={help}>{tr('Help me with this word', 'Patulong sa salitang ito')}</button>
              <button class="pill" disabled={skipsLeft <= 0} onClick={() => next('skipped')}>{skipsLeft > 0 ? tr(`Skip (${skipsLeft} left)`, `Laktawan (${skipsLeft} pa)`) : tr('No skips left', 'Wala nang puwedeng laktawan')}</button>
            </div>
            {skipsLeft <= 0 && <p class="note">{tr('Give it a try. You can ask for help with the word.', 'Subukan mo. Puwede kang humingi ng tulong sa salita.')}</p>}
          </>
        )}
      </div></div>
    </>
  )
}
