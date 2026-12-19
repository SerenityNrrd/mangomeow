import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Mango } from '../../../../Art'
import { HelperResult } from '../../../../Helpers'
import { useHelperAnswer } from '../../../../HelperReactions'
import { Icon } from '../../../../Sketch'
import { duration, recording, story } from '../../../../lib/mango'
import type { Lang } from '../../../../lib/voice'
import { TraceAct } from '../../../Trace'
import { MangoScene } from './Grove'
import { useStill, useStory } from './useStory'
import './mango.css'

export const mangoTitle = { en: 'M is for mango!', fil: 'M para sa mangga!' }

function PlayIcon({ pause }: { pause: boolean }) {
  return <svg class="draw-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d={pause ? 'M5 4H9V20H5ZM15 4H19V20H15Z' : 'M5 3L21 12L5 21Z'}/>
  </svg>
}

type Step = 'watch' | 'trace' | 'pick' | 'done'

export function MangoLesson({ lang, onExit }: { lang: Lang; onExit?: () => void }) {
  const fil = lang === 'fil'
  const Heading = onExit ? 'h3' : 'h2'
  const [step, setStep] = useState<Step>('watch')
  const [wrong, retry] = useState('')
  const reactToAnswer = useHelperAnswer()
  const region = useRef<HTMLDivElement>(null)
  const prompt = useRef<HTMLHeadingElement>(null)
  const playButton = useRef<HTMLButtonElement>(null)
  const still = useStill()
  const player = useStory(lang, still, () => setStep('trace'))
  const { cue, playing, silent, speak } = player
  const question = fil ? 'Sa anong titik nagsisimula ang mangga?' : 'Which letter does mango start with?'
  const praise = fil ? 'Magaling!' : 'Good job!'
  const tryAgain = fil ? 'Subukan ulit.' : 'Try again.'
  const replay = fil ? 'Ulitin' : 'Replay'
  const trace = story[story.length - 1]
  const soundLabel = silent ? (fil ? 'Buksan ang tunog' : 'Turn sound on') : (fil ? 'Patayin ang tunog' : 'Mute')
  const sound = (
    <button class="m-tool" type="button" title={soundLabel} aria-label={soundLabel} onClick={() => player.setSilent(!silent)}>
      {silent ? <svg class="draw-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9H6L12 4V20L6 15H2ZM16 9L22 15M16 15L22 9"/></svg> : <Icon n="speaker"/>}
    </button>
  )

  useLayoutEffect(() => {
    // Don't steal focus from an open menu or the accessibility panel.
    if (document.activeElement !== document.body && !region.current?.contains(document.activeElement)) return
    if (step !== 'watch') prompt.current?.focus()
    else if (onExit || playing) {
      playButton.current?.focus({ preventScroll: true })
      region.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [step])

  function practice() {
    reactToAnswer(null)
    player.pause()
    retry('')
    setStep('trace')
    speak(...recording(trace, lang))
  }
  function success() {
    reactToAnswer(true)
    setStep('done')
    speak(praise, lang)
  }

  return (
    <div ref={region} class="m-lesson" lang={lang}>
      <audio ref={player.audio} muted={silent} preload="none"/>
      {onExit && <button type="button" class="m-tool m-back" onClick={onExit}>
        <Icon n="back"/>{fil ? 'Mga titik' : 'Back to letters'}
      </button>}
      {step === 'watch' ? (
        <div class="m-book">
          <MangoScene cue={cue} fraction={player.fraction} lang={lang} still={still}/>
          <div class="m-caption" aria-live="polite" aria-atomic="true">
            {cue ? <p>{cue[lang]}</p> : <p class="m-title">{mangoTitle[lang]}</p>}
          </div>
          <div class="m-controls">
            <button ref={playButton} type="button" class="btn m-play" onClick={player.toggle}>
              <PlayIcon pause={playing}/>
              {playing ? (fil ? 'Ihinto' : 'Pause') : cue ? (fil ? 'Ituloy' : 'Resume') : (fil ? 'Simulan' : 'Play lesson')}
            </button>
            <button type="button" class="m-tool" aria-label={replay} title={replay} onClick={() => player.start()}><Icon n="replay"/></button>
            <div class="m-timeline" aria-hidden="true">
              <span><i style={{ width: (player.seconds / duration * 100) + '%' }}/></span>
              <span class="m-time">0:{String(Math.floor(player.seconds)).padStart(2, '0')} / 0:{Math.round(duration)}</span>
            </div>
            {sound}
            <button type="button" class="m-tool m-try" onClick={practice}><Icon n="pen"/>{fil ? 'Subukan' : 'Try it'}</button>
          </div>
        </div>
      ) : (
        <div class="m-book m-practice">
          {step === 'done' ? <>
            <HelperResult/>
            <Heading tabIndex={-1} ref={prompt}>{praise} {mangoTitle[lang]}</Heading>
            <button type="button" class="btn" onClick={practice}><Icon n="pen"/>{fil ? 'Isulat muli' : 'Trace again'}</button>
          </> : <>
            <div class="m-guides">
              <HelperResult/>
              {step === 'pick' && <Mango size={94}/>}
            </div>
            <Heading tabIndex={-1} ref={prompt}>{step === 'pick' ? question : (fil ? 'Bakasin ang malaking titik M.' : 'Trace the capital letter M.')}</Heading>
            {step === 'trace' ?
              <TraceAct item={{ skill: 'mango', key: 'M', answer: 'M', options: [], data: { g: 'M', tip: lang } }}
                mode="practice" done={false} onAnswer={success} onSkip={() => { reactToAnswer(null); setStep('pick'); speak(question, lang) }}
                sayTip={speak}/> :
              <>
                <div class="answers">
                  {['S', 'M', 'A'].map(letter =>
                    <button type="button" key={letter} onClick={() => {
                      if (letter === 'M') success()
                      else { reactToAnswer(false); retry(letter); speak(tryAgain, lang) }
                    }}>{letter}</button>)}
                </div>
                <p role="status">{wrong && (fil ? `${wrong} ang napili mo. Subukan ulit. Hanapin ang M.` : `You chose ${wrong}. Try again. Look for M.`)}</p>
              </>}
          </>}
          <div class="m-actions">
            <button type="button" class="m-tool" onClick={() => { reactToAnswer(null); retry(''); setStep('watch'); player.start() }}>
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
