import { useLessonSession } from '../../../session'
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { HelperResult, useHelperFeedback, usePickingHelper } from '../../../../Helpers'
import { useHelperAnswer } from '../../../../HelperReactions'
import { Icon } from '../../../../Sketch'
import { alphabet, storyFor, type Story } from '../../../../lib/mango'
import { speakAll, stopSpeaking } from '../../../../lib/speak'
import type { Lang } from '../../../../lib/voice'
import { TraceAct } from '../../../Trace'
import { MangoScene } from './Grove'
import { useStill, useStory } from './useStory'
import './mango.css'

function PlayIcon({ pause }: { pause: boolean }) {
  return <svg class="draw-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d={pause ? 'M5 4H9V20H5ZM15 4H19V20H15Z' : 'M5 3L21 12L5 21Z'}/>
  </svg>
}

const clock = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0')
type Step = 'watch' | 'trace' | 'pick' | 'done'

interface LessonProps {
  lang: Lang
  onExit?: () => void
  initial?: string
  onStory?: (story: Story) => void
}

export function MangoLesson({ lang, onExit, initial = 'A', onStory }: LessonProps) {
  const letters = alphabet[lang]
  const [selected, select] = useState(() => letters.find(l => l.toLowerCase() === initial.toLowerCase()) ?? 'A')
  const letter = letters.includes(selected) ? selected : 'A'
  const region = useRef<HTMLDivElement>(null)
  const [silent, setSilent] = useState(false)
  const [chosen, setChosen] = useState(false)
  const story = useMemo(() => storyFor(lang, letter), [lang, letter])
  const fil = lang === 'fil'
  useLayoutEffect(() => { onStory?.(story) }, [onStory, story])
  const next = letters[(letters.indexOf(letter) + 1) % letters.length]
  function choose(l: string) {
    if (letter === l) {
      region.current?.querySelector<HTMLButtonElement>('.m-play')?.focus()
      return
    }
    stopSpeaking()
    setChosen(true)
    select(l)
  }

  return (
    <div class="m-lesson" lang={lang} ref={region}>
      {onExit && <button type="button" class="m-tool m-back" onClick={onExit}>
        <Icon n="back"/>{fil ? 'Balik sa mga titik' : 'Back to letters'}
      </button>}
      <Player key={lang + letter} story={story} silent={silent} onMute={() => setSilent(!silent)}
        focusOnOpen={!!onExit || chosen} embedded={!!onExit} next={next} onNext={() => choose(next)}/>
      <div class="m-letters" role="group" aria-label={fil ? 'Pumili ng titik' : 'Choose a letter'}>
        <p>{fil ? 'Pumili ng titik' : 'Choose a letter'}</p>
        <div class="m-grid">
          {letters.map(l => <button type="button" key={l} aria-current={l === letter ? 'true' : undefined}
            onClick={() => choose(l)}>{l}</button>)}
        </div>
      </div>
    </div>
  )
}

interface PlayerProps {
  story: Story
  silent: boolean
  onMute: () => void
  focusOnOpen: boolean
  embedded: boolean
  next: string
  onNext: () => void
}

function Player({ story, silent, onMute, focusOnOpen, embedded, next, onNext }: PlayerProps) {
  const { letter, lang, duration, title, cues } = story
  const fil = lang === 'fil'
  const Heading = embedded ? 'h3' : 'h2'
  const [step, setStep] = useState<Step>('watch')
  const [wrong, retry] = useState('')
  const reactToAnswer = useHelperAnswer()
  const region = useRef<HTMLDivElement>(null)
  const prompt = useRef<HTMLHeadingElement>(null)
  const playButton = useRef<HTMLButtonElement>(null)
  const still = useStill()
  const player = useStory(story, still, silent)
  const { cue, playing, finished } = player
  const focusMode = useLessonSession()?.focus
  const feedback = useHelperFeedback(lang)
  const choosing = usePickingHelper()
  const praise = feedback?.cheer.text ?? (fil ? 'Magaling!' : 'Good job!')
  const encouragement = feedback?.encourage.text ?? (fil ? 'Subukan ulit.' : 'Try again.')
  useLayoutEffect(() => {
    if (choosing) player.pause()
  }, [choosing])
  useLayoutEffect(() => stopSpeaking, [silent])

  function respond(right: boolean) {
    if (focusMode) return
    reactToAnswer(right)
    if (silent) return
    if (feedback) speakAll([right ? feedback.cheer : feedback.encourage])
    else player.speak(right ? praise : encouragement, lang)
  }
  const replay = fil ? 'Ulitin' : 'Replay'
  const trace = fil ? 'Bakasin sa screen' : 'Trace on screen'
  const soundLabel = silent ? (fil ? 'Buksan ang tunog' : 'Turn sound on') : (fil ? 'Patayin ang tunog' : 'Mute')
  const sound = (
    <button key="sound" class="m-tool" type="button" title={soundLabel} aria-label={soundLabel} onClick={onMute}>
      {silent ? <svg class="draw-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9H6L12 4V20L6 15H2ZM16 8L22 15M16 15L22 8"/></svg> : <Icon n="speaker"/>}
    </button>
  )
  const nextButton = <button type="button" class="m-tool m-try" onClick={onNext}>
    {fil ? 'Sunod' : 'Next'} {next}<Icon n="next"/>
  </button>

  useLayoutEffect(() => {
    if (step !== 'watch') prompt.current?.focus()
    else if ((focusOnOpen || playing) && !document.activeElement?.closest('.mast, dialog, .a11y')) {
      playButton.current?.focus({ preventScroll: true })
      region.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [step])

  function practice() {
    stopSpeaking()
    reactToAnswer(null)
    player.pause()
    retry('')
    setStep('trace')
  }
  function success() {
    respond(true)
    setStep('done')
  }
  const letters = alphabet[lang]
  const i = letters.indexOf(letter)
  const choices = [letter, letters[(i + 6) % letters.length], letters[(i + 17) % letters.length]]
  const options = choices.slice(i % 3).concat(choices.slice(0, i % 3))

  return (
    <div ref={region} class="m-player" role="group" aria-label={fil ? `Kasama sina ${story.name} at Jack` : `With ${story.name} and Jack`}>
      <audio ref={player.audio} muted={silent} preload="none"/>
      {step === 'watch' ? (
        <div class="m-book">
          <MangoScene story={story} cue={cue} fraction={player.fraction} seconds={player.seconds} still={still || finished}/>
          <div class="m-caption" aria-live="polite" aria-atomic="true">
            {cue ? <p>{cue.text}</p> : <p class="m-title">{title}</p>}
          </div>
          <div class="m-controls">
            <button ref={playButton} type="button" class="btn m-play" aria-description={title} onClick={player.toggle}>
              {finished ? <Icon n="replay"/> : <PlayIcon pause={playing}/>}
              {finished ? replay : playing ? (fil ? 'Ihinto' : 'Pause') : cue ? (fil ? 'Ituloy' : 'Resume') : (fil ? 'Simulan' : 'Play lesson')}
            </button>
            {!finished && <button type="button" class="m-tool" aria-label={replay} title={replay} onClick={() => player.start()}><Icon n="replay"/></button>}
            <div key="timeline" class="m-timeline" aria-hidden="true">
              <span><i style={{ width: (player.seconds / duration * 100) + '%' }}/></span>
              <span class="m-time">{clock(player.seconds)} / {clock(duration)}</span>
            </div>
            {sound}
            {/* Keep the focused button mounted when the last line ends. */}
            <button type="button" key="activity" class={finished ? 'm-tool' : 'm-tool m-try'}
              onClick={() => finished ? practice() : player.start(cues.find(c => c.id === 'upper')!.start)}>
              {finished ? <><Icon n="pen"/>{trace}</> : <>{fil ? 'Sa hangin' : 'Air trace'}<Icon n="next"/></>}
            </button>
            {finished && nextButton}
          </div>
        </div>
      ) : (
        <div class="m-book m-practice">
          <HelperResult/>
          <Heading tabIndex={-1} ref={prompt}>{step === 'done' ? praise + ' ' + title : step === 'pick'
            ? (fil ? `Hanapin ang titik ${letter}.` : `Find the letter ${letter}.`)
            : (fil ? `Bakasin ang titik ${letter} sa screen.` : `Trace the letter ${letter} on screen.`)}</Heading>
          {step === 'done' ? <div class="m-actions">
            <button type="button" class="btn" onClick={practice}><Icon n="pen"/>{fil ? 'Isulat muli' : 'Trace again'}</button>
            {nextButton}
          </div> : step === 'trace' ?
            <TraceAct item={{ skill: 'mango', key: letter, answer: letter, options: [], data: { g: letter, tip: lang } }}
              mode="practice" done={false} onAnswer={success} onSkip={() => { stopSpeaking(); reactToAnswer(null); setStep('pick') }}
              silent={silent} sayTip={feedback ? undefined : player.speak}/> :
            <>
              <div class="answers">
                {options.map(l =>
                  <button type="button" key={l} onClick={() => {
                    if (l === letter) success()
                    else { respond(false); retry(l) }
                  }}>{l}</button>)}
              </div>
              <p role="status">{wrong && (fil ? `${wrong} ang napili mo. ${encouragement} Hanapin ang ${letter}.` : `You chose ${wrong}. ${encouragement} Look for ${letter}.`)}</p>
            </>}
          <div class="m-actions">
            <button type="button" class="m-tool m-play" onClick={() => { reactToAnswer(null); setStep('watch'); player.start() }}>
              <Icon n="replay"/>{replay}
            </button>
            {sound}
          </div>
        </div>
      )}
      {player.missing && !silent && <p class="m-notice" role="status">{fil
        ? 'Walang audio. Basahin ang mga salita sa screen.'
        : 'Audio unavailable. Follow the words on the screen.'}</p>}
    </div>
  )
}
