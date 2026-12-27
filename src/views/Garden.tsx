import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Link } from '../Link'
import { Icon } from '../Sketch'
import { duration, gardenTrack, lines, pickTime, revealTime } from '../lib/garden'
import { PaperGarden } from './PaperGarden'
import './garden.css'

const stamp = (ms:number) => Math.floor(ms/60000) + ':' + String(Math.floor(ms/1000)%60).padStart(2,'0')
const blocks = lines.map(line => line.text.split(' '))
const at = (ms:number) => lines.reduce((cur,c,i)=>c.start<=ms?i:cur,0)
const scenes = [
  'Rain falls through bite holes in the big green leaf over Mango. Haley looks up.',
  'A caterpillar wiggles above Mango’s glasses.',
  'The scene rewinds to a tiny egg on a leaf. A caterpillar hatches.',
  'The caterpillar takes bites out of the leaf and gets bigger.',
  'A green chrysalis hangs from a branch. A pair of wings takes shape inside.',
  'An adult butterfly emerges and spreads its orange and gold wings.',
  'The butterfly flies in a loop and lands on Mango’s nose.',
]
const describe = (n:number) => scenes[n<3?0:n<5?1:n<6?2:n<9?3:n<13?4:n<14?5:6]

export default function Garden() {
  const player = useRef<HTMLAudioElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const firstChoice = useRef<HTMLButtonElement>(null)
  const playButton = useRef<HTMLButtonElement>(null)
  const [playing,setPlaying] = useState(false)
  const [time,setTime] = useState(0)
  const [failed,setFailed] = useState(false)
  const [still,setStill] = useState(false)
  const [marked,setMarked] = useState(true)
  const [speed,setSpeed] = useState(1)
  const [choice,setChoice] = useState('')
  const [prompt,setPrompt] = useState(false)
  const answered = useRef(false)
  const n = at(time)
  const line = lines[n]
  const active = line.marks.reduce((last,t,i)=>t<=time+30 ? i : last,-1)
  const ended = time >= duration

  useLayoutEffect(()=>{
    const media = matchMedia('(prefers-reduced-motion:reduce)')
    const motion = () => setStill(media.matches || document.documentElement.hasAttribute('data-a11y-motion'))
    const observer = new MutationObserver(motion)
    observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-a11y-motion']})
    media.addEventListener('change',motion)
    motion()
    const audio = player.current!
    let frame = 0, last = -100
    function sync() {
      const ms = Math.min(duration,Math.round(audio.currentTime*1000))
      // A slow frame can jump past the entire gap before the answer. Explicit
      // jumps to a later line are handled by seek() and can skip the question.
      if (!answered.current && ms >= pickTime && !audio.paused && !audio.seeking) {
        audio.pause()
        if (ms >= revealTime) audio.currentTime=pickTime/1000
        setTime(pickTime)
        setPrompt(true)
        if (box.current?.contains(document.activeElement)) requestAnimationFrame(()=>firstChoice.current?.focus())
        return
      }
      setTime(ms)
    }
    function tick(now:number) {
      if (now-last >= 1000/30) {
        sync()
        last = now
      }
      if (!audio.paused) frame = requestAnimationFrame(tick)
    }
    function start() {
      cancelAnimationFrame(frame)
      frame=requestAnimationFrame(tick)
      setPlaying(true)
    }
    function pause() {
      cancelAnimationFrame(frame)
      sync()
      setPlaying(false)
    }
    const hide = () => { if(document.hidden) audio.pause() }
    audio.addEventListener('play',start)
    audio.addEventListener('pause',pause)
    audio.addEventListener('timeupdate',sync)
    audio.addEventListener('seeked',sync)
    document.addEventListener('visibilitychange',hide)
    return ()=>{
      cancelAnimationFrame(frame)
      observer.disconnect()
      media.removeEventListener('change',motion)
      audio.removeEventListener('play',start)
      audio.removeEventListener('pause',pause)
      audio.removeEventListener('timeupdate',sync)
      audio.removeEventListener('seeked',sync)
      document.removeEventListener('visibilitychange',hide)
      audio.pause()
    }
  },[])

  function seek(ms:number) {
    const audio=player.current!
    answered.current=ms >= revealTime
    if(ms < revealTime) setChoice('')
    if (ms >= pickTime && ms < revealTime) {
      audio.pause()
      setPrompt(true)
    } else setPrompt(false)
    audio.currentTime=ms/1000
    setTime(ms)
  }
  function play(from?:number) {
    const audio=player.current!
    if (audio.error) audio.load()
    if (from!==undefined) seek(from)
    else if (audio.ended) seek(0)
    setFailed(false)
    audio.playbackRate=speed
    audio.play().catch(e=>{ if(e.name!=='AbortError')setFailed(true) })
    const rect=box.current!.getBoundingClientRect()
    if (rect.top<0 || rect.bottom>window.innerHeight-8) {
      window.scrollBy({top:rect.top-Math.max(4,(innerHeight-rect.height)/2),behavior:'instant'})
    }
  }
  function guess(answer:string) {
    answered.current=true
    setChoice(answer)
    play(revealTime)
    requestAnimationFrame(()=>playButton.current?.focus({preventScroll:true}))
  }
  return <article lang="en" class="garden-story">
    <header class="garden-title">
      <p>Grade 4 Science <span>•</span> Animated read-along</p>
      <h1>Who ate my umbrella?</h1>
    </header>
    <div class="garden-player" ref={box}>
      <audio ref={player} preload="metadata" src={gardenTrack} onEnded={()=>setTime(duration)}
        onError={()=>{setFailed(true);setPlaying(false)}}/>
      <div class="garden-scene" role="img" aria-label={describe(n)}>
        <PaperGarden time={time} line={n} still={still}/>
      </div>
      <div class="garden-script">
        {prompt ? <div class="garden-pick" role="group" aria-labelledby="garden-question">
          <strong id="garden-question">What does the caterpillar do next?</strong>
          <div>
            <button class="btn alt" ref={firstChoice} onClick={()=>guess('fly')}>Fly away</button>
            <button class="btn alt" onClick={()=>guess('pupa')}>Form a chrysalis</button>
          </div>
        </div> : <>
          <strong class="garden-speaker">{line.who}</strong>
          <p>{blocks[n].map((w,i)=><>{i>0?' ':''}<span data-current={marked&&i===active&&!ended?'yes':undefined}>{w}</span></>)}</p>
        </>}
      </div>
      <div role="status" class="garden-status">
        {failed ? 'The audio could not load. Use the transcript below or press Play to try again.'
        : prompt ? 'Choose an answer or skip the question to continue.'
        : choice && n===9 ? (choice==='pupa'?'You got it! The chrysalis comes next.':'Wings come later. First comes the chrysalis.') : ''}
      </div>
      <div class="garden-controls">
        <button type="button" class="garden-play" ref={playButton} onClick={()=>{
          if(prompt) guess('')
          else if(playing) player.current!.pause()
          else play()
        }}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path fill="currentColor" d={playing?'M3 2H8V18H3ZM12 2H17V18H12Z':'M4 1L19 10L4 19Z'}/></svg>
          {prompt?'Skip':playing?'Pause':ended?'Replay':time?'Resume':'Play'}
        </button>
        <button aria-label="Previous line" title="Previous line" onClick={()=>play(lines[Math.max(n-1,0)].start)}><Icon n="back"/></button>
        <button aria-label="Repeat this line" title="Repeat this line" onClick={()=>play(line.start)}><Icon n="replay"/></button>
        <button aria-label="Next line" title="Next line" disabled={n===lines.length-1}
          onClick={()=>play(lines[n+1].start)}><Icon n="next"/></button>
        <label class="garden-speed">Speed
          <select value={speed} onChange={e=>{const v=Number(e.currentTarget.value);player.current!.playbackRate=v;setSpeed(v)}}>
            {[.75,1,1.25].map(s=><option value={s} key={s}>{s}×</option>)}
          </select>
        </label>
      </div>
      <label class="garden-time">
        <span>{stamp(time)}</span>
        <input type="range" min="0" max={duration} step="100" value={time} aria-label="Story position"
          aria-valuetext={stamp(time)+' of '+stamp(duration)} onInput={e=>seek(Number(e.currentTarget.value))}/>
        <span>{stamp(duration)}</span>
      </label>
    </div>
    <div class="garden-below">
      <label><input type="checkbox" checked={marked} onChange={()=>setMarked(!marked)}/> Highlight words</label>
      <span>Read it. See it. Hear it.</span>
    </div>
    <details class="garden-lines">
      <summary>Read the whole story</summary>
      <p>Choose a line to hear it again.</p>
      {lines.map((row,i)=><div key={i}>
        {describe(i)!==describe(i-1) || i===0 ? <p class="garden-direction">{describe(i)}</p> : null}
        <button onClick={()=>{play(row.start);playButton.current?.focus({preventScroll:true})}}>
          <strong>{stamp(row.start)} · {row.who}</strong> {row.text}
        </button>
      </div>)}
    </details>
    <p class="garden-source">A MangoMeow PH story with AI voices. Science source
      {' '}<a href="https://www.floridamuseum.ufl.edu/discover-butterflies/faq/">Florida Museum of Natural History</a>.
    </p>
    <Link href="/read/life-cycles" class="garden-back"><Icon n="back"/> Full class · Two lives, two cycles</Link>
  </article>
}
