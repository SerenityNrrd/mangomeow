// These three activities are practice only. They never write answers or unlock units.
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Drawing, Mango } from '../Art'
import { useHelperAnswer } from '../HelperReactions'
import { useHelperFeedback, usePickingHelper } from '../Helpers'
import { Icon } from '../Sketch'
import { Link } from '../app'
import { useCopy } from '../Language'
import { TraceAct } from '../lessons/Trace'
import { useCount } from '../lessons/early/math/kit'
import { playing, speak, speakAll, stopSpeaking } from '../lib/speak'
import { countQuestion, letters, spellingWords, tracePrompt } from '../lib/demo'
import { countInstruction } from '../lib/count-instruction'
import { LessonPreview } from './LessonPreview'

export function useActivities() {
  const { lang, tr } = useCopy()
  const words = spellingWords[lang]
  return [
    {
      id: 'count',
      opening: countQuestion[lang],
      title: tr('Count mangoes', 'Bilangin ang mangga'),
      level: 'Pre-K',
      subject: tr('Math', 'Matematika'),
      sketch: 'round',
    },
    {
      id: 'write',
      opening: tracePrompt(letters[0], lang),
      title: tr('Trace letters', 'Bakasin ang titik'),
      level: tr('Kindergarten', 'Kinder'),
      subject: tr('Writing', 'Pagsulat'),
      sketch: 'tall',
    },
    {
      id: 'spell',
      opening: words[0],
      words,
      title: tr('Spell a word', 'Baybayin ang salita'),
      level: tr('Grade 1', 'Baitang 1'),
      subject: tr('Spelling', 'Pagbaybay'),
      sketch: 'typing',
    },
  ] as const
}

export function MiniLesson() {
  const unit = new URLSearchParams(location.search).get('unit')
  if (unit) return <LessonPreview key={unit} id={unit} />
  return <Play />
}

function Mangoes({ amount, onCount }: { amount: number; onCount: () => void }) {
  const { tr } = useCopy()
  const { marks, count, tap } = useCount(amount)
  const tip = countInstruction({ alt: 'mango', many: 'mangoes', ask: countQuestion }, amount, count)
  return (
    <>
      <p class="count-tip" id="count-tip">{tr(tip.en, tip.fil)}</p>
      <div class="bunch" role="group" aria-labelledby="count-tip">
        {marks.map((number, i) => (
          <button
            key={i}
            type="button"
            aria-disabled={!!number}
            aria-label={number ? tr(`Mango counted as ${number}`, `Mangga, bilang ${number}`) : tr('Count this mango', 'Bilangin ang manggang ito')}
            onClick={() => {
              if (number) return
              onCount()
              tap(i)
            }}
          >
            <Mango />
            {number > 0 && <span>{number}</span>}
          </button>
        ))}
      </div>
      <span class="visually-hidden" role="status">{count || ''}</span>
    </>
  )
}

function Play() {
  const { lang, tr } = useCopy()
  const activities = useActivities()
  const activity = new URLSearchParams(location.search).get('activity')
  const item = activities.find((a) => a.id === activity) ?? activities[0]
  const { id } = item
  const [at, setAt] = useState(0)
  const reactToAnswer = useHelperAnswer(at)
  const feedback = useHelperFeedback()
  const choosing = usePickingHelper()
  const [correct, right] = useState(false)
  const [wrong, miss] = useState(false)
  const [peek, show] = useState(false)
  const [pick, picking] = useState(false)
  const [answer, input] = useState('')
  const panel = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const first = useRef<HTMLButtonElement>(null)
  const cue = useRef<number>()
  const amount = [3, 5, 4][at]
  const g = letters[at]
  // Keep a word already being answered in its teaching language.
  const [startedIn, setStartedIn] = useState<typeof lang>()
  const voice = id === 'spell' ? startedIn ?? lang : lang
  const word = id === 'spell' ? spellingWords[voice][at] : ''
  const choices =
    id === 'count'
      ? [
          [1, 3, 5],
          [5, 4, 3],
          [3, 5, 4],
        ][at]
      : [
          ['A', 'M', 'S'],
          ['A', 'S', 'M'],
          ['M', 'A', 'S'],
        ][at]
  const question =
    id === 'count'
      ? item.opening
      : id === 'spell'
        ? tr('Spell the word', 'Baybayin ang salita')
        : pick
          ? tr('Find the capital letter ', 'Hanapin ang malaking titik ') + g
          : tr('Trace the letter ', 'Bakasin ang titik ') + g
  const prompt = !g ? '' : id === 'write' ? tracePrompt(g, lang, pick) : id === 'spell' ? word : question

  function check(value: string | number) {
    clearTimeout(cue.current)
    const ok = value === { count: amount, write: g, spell: word }[id]
    reactToAnswer(ok)
    miss(!ok)
    if (feedback) speakAll([ok ? feedback.cheer : feedback.encourage])
    else speak(ok ? tr('Good job!', 'Tama!') : tr('Try again.', 'Subukan ulit.'), lang)
    if (ok) {
      right(true)
    } else {
      if (id === 'spell') document.querySelector<HTMLInputElement>('#spelling')?.select()
    }
  }

  useLayoutEffect(() => {
    if (correct) next.current?.focus()
    else if (pick) first.current?.focus()
    else if (at > 0) {
      panel.current?.focus({ preventScroll: true })
      scrollTo(0, 0)
    }
  }, [at, pick, correct])

  useLayoutEffect(() => { if (choosing) clearTimeout(cue.current) }, [choosing])

  useEffect(() => {
    if (!prompt) return
    // A tap on a homepage card already started the prompt. Direct links
    // and later questions still need their own cue.
    if (!playing(prompt, voice)) {
      cue.current = window.setTimeout(() => {
        if (!next.current) speak(prompt, voice)
      }, 350)
    }
    return () => {
      clearTimeout(cue.current)
      stopSpeaking()
    }
  }, [prompt, voice])

  if (at === 3)
    return (
      <section class="page-row compact finish">
        <Drawing name="tiny" />
        <h1 ref={panel} tabIndex={-1} lang="fil">
          Magaling!
        </h1>
        <p>{tr('You finished all three. Ready to try something else?', 'Natapos mo ang tatlo. Susubok ka pa ba ng iba?')}</p>
        <div class="actions">
          <Link class="primary" href="/#activities">
            {tr('Choose another lesson', 'Pumili ng ibang aralin')}
            <Icon n="next" />
          </Link>
          <Link class="link" href="/learn">
            {tr('Go to my lessons', 'Mga aralin ko')}
          </Link>
        </div>
      </section>
    )

  function advance() {
    miss(false)
    right(false)
    show(false)
    picking(false)
    setStartedIn(undefined); input('')
    setAt(at + 1)
  }
  return (
    <section class="page-row session">
      <div class="lesson-head">
        <Link href="/#activities">
          <Icon n="back" />
          {tr('All activities', 'Mga gawain')}
        </Link>
        <strong>{at + 1} / 3</strong>
      </div>
      <div class="progress" aria-hidden="true">
        {[0, 1, 2].map((n) => (
          <i class={n < at || (n === at && correct) ? 'complete' : n === at ? 'current' : ''} />
        ))}
      </div>
      <div class="lesson-grid">
        <div class="coach">
          <div class="tag">
            {item.subject} · {item.level}
          </div>
          <h1 ref={panel} tabIndex={-1}>
            {question}
          </h1>
          <button class="listen secondary" onClick={() => { clearTimeout(cue.current); speak(prompt, voice) }}>
            <Icon n="speaker" />
            {id === 'spell' ? tr('Hear the word', 'Pakinggan ang salita') : tr('Hear it again', 'Pakinggan muli')}
          </button>
          <Drawing name={item.sketch} />
        </div>
        <div class="exercise" key={at}>
          {id === 'count' && <Mangoes amount={amount} onCount={() => { clearTimeout(cue.current); miss(false) }} />}
          {id === 'write' && !pick && (
            <TraceAct
              key={g}
              item={{ skill: 'mini', key: g, options: [], answer: g, data: { g, tip: lang } }}
              mode="practice"
              done={correct}
              onAnswer={check}
              onSkip={() => picking(true)}
            />
          )}
          {choices && (id === 'count' || pick) && (
            <div class="answers">
              {choices.map((c, i) => (
                <button
                  ref={!i ? first : null}
                  disabled={correct}
                  class={correct && c === (pick ? g : amount) ? 'yes' : ''}
                  onClick={() => check(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          {id === 'spell' && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (answer.trim() && !correct) check(answer.trim().toLowerCase())
              }}
            >
              <div class="memory" aria-live="polite">
                {peek || correct ? word : word.split('').map(() => <i aria-hidden="true" />)}
              </div>
              <label for="spelling">{tr('Type the word', 'I-type ang salita')}</label>
              <input
                type="text"
                maxLength={16}
                id="spelling"
                autoComplete="off"
                autocapitalize="off"
                spellcheck={false}
                value={answer}
                disabled={correct}
                onInput={(e) => {
                  setStartedIn(voice); input(e.currentTarget.value)
                  miss(false)
                }}
              />
              {!correct && (
                <div class="spell-buttons">
                  <button class="primary" disabled={!answer.trim()}>
                    {tr('Check', 'Suriin')}
                  </button>
                  <button class="link" type="button" onClick={() => show(!peek)}>
                    {peek ? tr('Hide word', 'Takpan') : tr('Show word', 'Ipakita')}
                  </button>
                </div>
              )}
            </form>
          )}
          <p class="feedback" role="status">
            {(correct || wrong) && <Drawing name={item.sketch}/>}
            {correct ? (
              <span>{feedback?.cheer.text ?? tr('Good job!', 'Tama!')}</span>
            ) : wrong ? (
              <span>{feedback && feedback.encourage.text + ' '}{id === 'count' ? (
                tr('Count all the mangoes, then choose the last number.', 'Bilangin lahat ng mangga, saka piliin ang huling bilang.')
              ) : id === 'spell' ? (
                tr('Listen again or take a peek at the word.', 'Pakinggan muli o tingnan ang salita.')
              ) : (
                tr('Look for the letter ', 'Hanapin ang titik ') + g
              )}</span>
            ) : (
              ''
            )}
          </p>
          {correct && (
            <button ref={next} class="primary" onClick={advance}>
              {at === 2 ? tr('Finish', 'Tapos na') : tr('Next', 'Susunod')} <Icon n="next" />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
