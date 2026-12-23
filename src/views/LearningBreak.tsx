import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { useCopy } from '../Language'
import { getLearner, learnerStage } from '../lib/store'
import { family } from '../lib/classroom'
import { breakAfter, clockAt, studyMinutes } from '../lib/study-time'
import { stopSpeaking } from '../lib/speak'
import type { Stage } from '../lib/skills'
import type { ComponentType } from 'preact'

function readClock() {
  try { return JSON.parse(localStorage.getItem('mm.learnTime') || 'null') } catch { return null }
}

// Pause the lesson in place. A break never submits an answer or restarts a test.
export function useStudyTime(active: boolean) {
  const learner = getLearner(), id = learner?.id ?? '', stage = learnerStage(learner)
  const [due, setDue] = useState(false)
  const clock = useRef(clockAt(readClock(),id,Date.now()))
  const save = () => {
    try { localStorage.setItem('mm.learnTime',JSON.stringify(clock.current)) } catch { /* still works in memory */ }
  }
  useEffect(() => {
    if (!active || !id || due) return
    let start = 0
    const tick = () => {
      const now = Date.now()
      if (start && getLearner()?.id === id) {
        const delta = Math.max(0,now - start)
        const value = clock.current
        value.elapsed += delta
        value.eyes += delta
        value.at = now
        save()
        if (value.elapsed >= breakAfter(stage)) { setDue(true); start = 0; return }
      } else clock.current = clockAt(readClock(),id,now)
      start = document.hidden ? 0 : now
    }
    const changed = () => { if (document.hidden) tick(); else { start = 0; tick() } }
    tick()
    const interval = window.setInterval(() => { if (!document.hidden) tick() },5000)
    document.addEventListener('visibilitychange',changed)
    window.addEventListener('pagehide', tick)
    return () => {
      if (start) tick()
      clearInterval(interval)
      document.removeEventListener('visibilitychange',changed)
      window.removeEventListener('pagehide',tick)
    }
  },[id,stage,active,due])
  const resume = () => { clock.current = clockAt(null,id,Date.now()); save(); setDue(false) }
  const eyesDue = () => {
    if (clock.current.eyes < 20 * 60000 || due) return false
    clock.current.eyes = 0
    save()
    return true
  }
  return { due, eyesDue, prompt: due && active ? <LearningBreak stage={stage} resume={resume}/> : null }
}

export function TimeNote({ stage }: {stage: Stage}) {
  const { tr } = useCopy()
  const minutes = studyMinutes(stage)
  const time = minutes < 120 ? tr(`${minutes} minutes`,`${minutes} minuto`) : tr(`${minutes/60} hours`,`${minutes/60} oras`)
  return <p class="time-note">{tr(`Break reminder after ${time} of lessons. You can rest anytime.`,
    `Paalala sa pahinga pagkaraan ng ${time} ng pag-aaral. Puwedeng magpahinga anumang oras.`)}</p>
}

function LearningBreak({stage,resume}: {stage:Stage;resume:()=>void}) {
  const { tr } = useCopy()
  const ref = useRef<HTMLDialogElement>(null)
  const [Game, setGame] = useState<ComponentType | null>(null)
  const [online,setOnline] = useState(navigator.onLine)
  const [resting,rest] = useState(false)
  useLayoutEffect(() => {
    stopSpeaking()
    const dialog = ref.current!
    dialog.showModal()
    const connection = () => setOnline(navigator.onLine)
    window.addEventListener('online',connection)
    window.addEventListener('offline',connection)
    return () => {
      window.removeEventListener('online',connection)
      window.removeEventListener('offline',connection)
      dialog.close()
    }
  },[])
  useLayoutEffect(() => { ref.current?.querySelector<HTMLElement>('h2')?.focus() },[Game,resting])
  const minutes = studyMinutes(stage)
  return <dialog class={'learn-break' + (Game ? ' break-game' : '')} ref={ref} aria-labelledby="break-title" onClose={resume}>
    <h2 id="break-title" tabIndex={-1}>{tr('Time for a break','Magpahinga muna')}</h2>
    {Game ? <><button class="btn alt" onClick={() => setGame(null)}>{tr('Finish playing','Tapos na sa laro')}</button><Game/></>
      : <>
        <p>{tr(`You’ve studied for ${minutes} minutes. Stretch, get a drink or look outside. Your place is saved here.`,
          `${minutes} minuto ka nang nag-aaral. Mag-unat, uminom ng tubig o tumingin sa labas. Nakatabi rito ang aralin mo.`)}</p>
        {!resting && <button class="btn" onClick={() => rest(true)}>{tr('Take a screen break','Magpahinga muna sa screen')}</button>}
        {resting && <p role="status">{tr('Come back when you’re ready.', 'Bumalik kapag handa ka na.')}</p>}
        <button class="btn alt" onClick={() => ref.current?.close()}>{tr('Resume lesson','Ituloy ang aralin')}</button>
        {!resting && <div class="break-options">
          {family ? <button class="linkbtn" onClick={async () => {
            const game = await import('../games/mango-links/MangoLinks')
            setGame(() => game.default)
          }}>{tr('Play Mango Links','Maglaro ng Mango Links')}</button>
            : <a href="/games/mango-links" target="_blank" rel="noopener noreferrer">{tr('Play Mango Links','Maglaro ng Mango Links')}</a>}
          {online && <a href="https://www.youtube.com/@mangomeowph" target={family ? undefined : '_blank'} rel="noopener noreferrer">
            {tr('Watch MangoMeow on YouTube with a grown-up','Manood ng MangoMeow sa YouTube kasama ang nakatatanda')}</a>}
        </div>}
      </>}
  </dialog>
}
