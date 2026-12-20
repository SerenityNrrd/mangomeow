import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Cat } from '../../Art'
import { Icon } from '../../Sketch'
import { useCopy } from '../../Language'
import { BubbleDefs, Cannon, Coast, Orb } from './Art'
import { advance, capacity, cells, center, clamp, height, muzzle, outcome, pop, restore, saveKey, shoot, step, trace, width } from './game'
import { useVictory, Victory } from '../Victory'
import { Whale } from './Whale'
import css from './pop.css?inline'

const names = [
  ['Star', 'Bituin'], ['Heart', 'Puso'], ['Diamond', 'Brilyante'], ['Clover', 'Dahon'], ['Moon', 'Buwan'], ['Burst', 'Sabog'],
]
type Shot = NonNullable<ReturnType<typeof shoot>>
type Effect = { shot: Shot; previous: number[]; id: number }
type Impact = { n: number; x: number; y: number; id: number }

function read(key: string) {
  try { return localStorage.getItem(key) } catch { return null }
}
const still = () => document.documentElement.hasAttribute('data-a11y-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches

function Guide({ points, slot, good }: { points: Shot['path']['points']; slot: number; good: boolean }) {
  const line = points.map(p => p.x + ',' + p.y).join(' ')
  const end = center(slot)
  return <g stroke-linecap="round">
    <polyline fill="none" stroke="#143450" stroke-width="7" stroke-dasharray="0.1 17" points={line}/>
    <polyline fill="none" stroke="#fff" stroke-width="3.8" stroke-dasharray="0.1 17" points={line}/>
    {slot >= 0 && <g transform={'translate('+end.x+' '+end.y+')'}>
      <circle r="18" fill="#ffffff88" stroke="#12324c" stroke-dasharray={good ? undefined : '4 6'} stroke-width="2.7"/>
      <circle r="15" fill="none" stroke="#fff" stroke-width="2"/>
      {good && <path d="M-8 0l5 5L8-6" fill="none" stroke="#103047" stroke-width="4" stroke-linejoin="round"/>}
    </g>}
  </g>
}

function Splash({ effect }: { effect: Effect }) {
  const { shot, previous } = effect
  return <>
    {shot.fallen.map(i => <g key={i} class="pop-drop" style={{ animationDelay:(i % 5) * 70 + 'ms' }}>
      <Orb n={previous[i]} {...center(i)}/>
    </g>)}
    {shot.popped.map(i => <g key={i} transform={'translate('+center(i).x+' '+center(i).y+')'}>
      <g class="pop-spark">
        <circle r="14" stroke="#fff" fill="#fff599" stroke-width="2"/>
        <path d="M0-19V-27M0 19V27M-19 0H-27M19 0H27" stroke="#ffffc7" stroke-width="5" stroke-linecap="round"/>
      </g>
    </g>)}
  </>
}

export default function MangoPop() {
  const { tr, lang } = useCopy()
  const [game, setGame] = useState(() => restore(read(saveKey)))
  const [sound, setSound] = useState(() => read('mm.pop.muted') !== '1')
  const [saved, setSaved] = useState(true)
  const victory = useVictory([
    [.24, 330, .22, 660], [.42, 440, .2, 880], [.6, 550, .2, 1100],
    [.91, 494, .22, 988], [1.11, 659, .32, 1318], [1.38, 440, .6], [1.38, 880, .6],
  ])
  const [angle, aim] = useState(0)
  const [armed, arm] = useState(false)
  const [flying, fly] = useState(false)
  const [effect, show] = useState<Effect>()
  const [message, say] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [impact, setImpact] = useState<Impact>()
  const shotFrame = useRef(0)
  const ball = useRef<SVGGElement>(null)
  const board = useRef<HTMLButtonElement>(null)
  const proceed = useRef<HTMLButtonElement>(null)
  const help = useRef<HTMLDialogElement>(null)
  const expandButton = useRef<HTMLButtonElement>(null)
  const wasExpanded = useRef(false)
  const audio = useRef<AudioContext | null>(null)
  const contact = useRef<number>()
  const previousMode = useRef(outcome(game))
  const { level, current, next, score, best, power, shots } = game
  const mode = outcome(game)
  const playing = mode === 'playing'
  const won = mode === 'won'
  const active = armed ? 6 : current
  const name = (index: number) => names[index - 1][lang === 'fil' ? 1 : 0]
  const target = trace(game.board, angle)
  const match = playing && target.slot >= 0 ? pop(game.board, current, target.slot, armed) : undefined
  const clears = match?.popped.length ? match.popped.length + match.fallen.length : 0
  const where = target.slot >= 0 ? tr('Row ', 'Hanay ') + (Math.floor(target.slot / 9) + 1) + tr(', column ', ', puwesto ') + (1 + target.slot % 9) : ''
  const prediction = [name(active),where,target.banks ? tr('Bank shot','Talbog') : '',
    clears ? tr('Will clear ', 'Mawawala ang ') + clears : tr('No match','Walang tugma')].filter(Boolean).join('. ')
  const intro = tr('Tap to shoot. Match 3 or more to pop!', 'I-tap para tumira. Pagtapatin ang 3 o higit pa!')
  useLayoutEffect(() => {
    try { localStorage.setItem(saveKey, JSON.stringify(game)); setSaved(true) } catch { setSaved(false) }
  }, [game])
  useLayoutEffect(() => {
    if (previousMode.current === mode) return
    previousMode.current = mode
    if (playing) board.current?.focus({preventScroll:true})
    else proceed.current?.focus()
  }, [mode])
  useEffect(() => () => {
    cancelAnimationFrame(shotFrame.current)
    void audio.current?.close()
  }, [])
  useEffect(() => { say('') }, [lang])
  useEffect(() => {
    if (!effect) return
    const timer = window.setTimeout(() => show(undefined), 1650)
    return () => window.clearTimeout(timer)
  }, [effect])
  useEffect(() => {
    if (!impact) return
    const timer = window.setTimeout(() => setImpact(undefined), 520)
    return () => window.clearTimeout(timer)
  }, [impact?.id])
  useEffect(() => {
    if (!expanded) {
      if (wasExpanded.current) expandButton.current?.focus({ preventScroll: true })
      wasExpanded.current = false
      return
    }
    const outside = [...document.querySelectorAll<HTMLElement>('.skip,.site-notice,.mast,.game-menu,.game-download,.site-foot,.a11y-btn')]
    const inertBefore = outside.map(node => node.inert)
    const overflowBefore = document.body.style.overflow
    outside.forEach(node => { node.inert = true })
    document.body.style.overflow = 'hidden'
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) setExpanded(false)
    }
    window.addEventListener('keydown', escape)
    requestAnimationFrame(() => expandButton.current?.focus({ preventScroll: true }))
    wasExpanded.current = true
    return () => {
      window.removeEventListener('keydown', escape)
      outside.forEach((node, index) => { node.inert = inertBefore[index] })
      document.body.style.overflow = overflowBefore
    }
  }, [expanded])

  function tone(freq: number, to: number, delay = 0, length = .12) {
    if (!sound || !window.AudioContext) return
    try {
      const ctx = audio.current ?? (audio.current = new AudioContext())
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
      const osc = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime + delay
      osc.connect(gain).connect(ctx.destination)
      osc.frequency.setValueAtTime(freq, t)
      osc.frequency.exponentialRampToValueAtTime(to, t + length)
      gain.gain.setValueAtTime(.001, t)
      gain.gain.linearRampToValueAtTime(.1, t + .01)
      gain.gain.exponentialRampToValueAtTime(.001, t + length)
      osc.start(t); osc.stop(t + length)
    } catch { /* Audio is optional. */ }
  }
  function toggleSound() {
    setSound(!sound)
    if (sound) { void audio.current?.close(); audio.current = null }
    try { localStorage.setItem('mm.pop.muted', sound ? '1' : '0') } catch { /* Session only. */ }
  }
  function land(shot: Shot) {
    const { result, points, path, popped, fallen } = shot
    const celebration = outcome(result) === 'won'
    if (popped.length) {
      const pitch = 415 + result.combo * 70
      tone(pitch, pitch * 1.75)
      for (let i = 1; i < Math.min(4, popped.length); i++) tone(pitch + 65 * i, pitch * 2, .04 * i, .09)
      if (fallen.length) tone(960, 240, .13, .24)
      if (celebration) victory.start(sound)
    } else tone(260, 125)
    const label = [
      path.banks && points ? tr('Bank shot', 'Talbog') : '',
      result.combo > 1 ? '×' + result.combo + ' combo' : '',
      fallen.length ? fallen.length + tr(' dropped', ' ang bumagsak') : '',
      points ? '+' + points : tr('Line up three of a kind.', 'Pagdikitin ang tatlong magkatulad.'),
      result.power === capacity && power < capacity ? tr('Burst ready!', 'Handa na ang Sabog!') : '',
    ].filter(Boolean).join(' · ')
    say(label)
    if (points && !still()) show({ shot, previous: game.board, id: performance.now() })
    setGame(result); arm(false); fly(false)
    shotFrame.current = 0
    ball.current?.removeAttribute('transform')
  }
  function fire(direction: number) {
    if (!playing || flying || shotFrame.current) return
    const shot = shoot(game, direction, armed)
    if (!shot) return
    aim(direction)
    show(undefined)
    setImpact(undefined)
    tone(210, 650)
    if (still()) {
      const endpoint = shot.path.points[shot.path.points.length - 1]
      setImpact({ n: active, x: endpoint.x, y: endpoint.y, id: performance.now() })
      land(shot)
      return
    }
    fly(true)
    const points = shot.path.points
    const start = performance.now()
    const frame = (now: number) => {
      let remaining = (now - start) * .78
      for (let i = 1; i < points.length; i++) {
        const a = points[i-1], b = points[i]
        const distance = Math.hypot(b.x-a.x, b.y-a.y)
        if (distance > remaining && !still()) {
          const t = Math.max(0, remaining) / distance
          ball.current?.setAttribute('transform', 'translate(' + (a.x + (b.x-a.x)*t - muzzle.x) + ' ' + (a.y + (b.y-a.y)*t - muzzle.y) + ')')
          shotFrame.current = requestAnimationFrame(frame)
          return
        }
        remaining -= distance
      }
      land(shot)
    }
    shotFrame.current = requestAnimationFrame(frame)
  }
  function point(e: PointerEvent) {
    const r = board.current!.querySelector('svg')!.getBoundingClientRect()
    const dx = (e.clientX - r.left) / r.width * width - muzzle.x
    const dy = muzzle.y - (e.clientY - r.top) / r.height * height
    return clamp(Math.round(Math.atan2(dx, Math.max(20,dy)) * 180 / Math.PI))
  }
  function adjust(dir: number) {
    if (!playing || flying) return
    aim(step(game.board, angle, dir))
  }
  function swap() {
    if (!playing || flying || armed || current === next) return
    setGame({...game, current: next, next: current})
    tone(330, 460)
    say(tr('Swapped to ', 'Ipinalit ang ') + name(next))
  }
  function burst() {
    if (!playing || flying || power !== capacity) return
    arm(!armed)
    tone(armed ? 500 : 270, armed ? 270 : 700)
    say(armed ? tr('Regular shot', 'Karaniwang tira') : tr('Burst armed. Tap to blast!', 'Handa na ang Sabog. I-tap para tumira!'))
  }
  function restart() {
    setGame(advance(game)); aim(0); arm(false); say(''); show(undefined)
  }
  const hotkeys = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.altKey || e.metaKey || !playing || help.current?.open) return
    switch (e.key.toLowerCase()) {
      case 'arrowleft': adjust(-1); break
      case 'arrowright': adjust(1); break
      case 's': if (!e.repeat) swap(); break
      case 'b': if (!e.repeat) burst(); break
      default: return
    }
    e.preventDefault()
  }
  return <section class={'pop' + (expanded ? ' pop-expanded' : '')} role={expanded ? 'dialog' : undefined} aria-modal={expanded ? true : undefined} aria-labelledby="pop-title" onKeyDown={hotkeys}>
    <style>{css}</style>
    <div class="pop-panel">
      <div class="pop-heading">
        <div class="pop-mango" aria-hidden="true"><Cat full size={142}/></div>
        <h1 id="pop-title">Mango Pop</h1>
        <div class="pop-options">
          <button type="button" aria-pressed={sound} aria-label={tr('Sound effects','Tunog')} onClick={toggleSound} class="pop-sound">
            <Icon n="speaker"/>{!sound && <span aria-hidden="true"/>}
          </button>
          <button type="button" aria-label={tr('How to play', 'Paano maglaro')} aria-haspopup="dialog" class="pop-help" onClick={() => help.current?.showModal()}>?</button>
          <button type="button" ref={expandButton} class="pop-expand" aria-pressed={expanded}
            aria-label={expanded ? tr('Exit expanded game', 'Isara ang pinalawak na laro') : tr('Expand game', 'Palawakin ang laro')}
            onClick={() => setExpanded(value => !value)}>
            <Icon n={expanded ? 'contract' : 'expand'} />
          </button>
        </div>
      </div>
      <dl class="pop-stats">
        <div><dt>{tr('Level','Antas')}</dt><dd>{level + 1}</dd></div>
        <div><dt>{tr('Score','Puntos')}</dt><dd>{score}</dd></div>
        <div><dt>{tr('Best','Rekord')}</dt><dd>{best}</dd></div>
        <div class={shots <= 4 ? 'pop-low' : ''}><dt>{tr('Shots','Tira')}</dt><dd>{shots}</dd></div>
      </dl>
      <p class="pop-info" role="status" aria-atomic="true">{message || intro}
        <span class="ml-sr">{playing ? ' ' + prediction + '. ' + shots + tr(' shots left',' natitirang tira') : ''}</span>
      </p>
      <p class="pop-tip">{tr('Bank a shot off a wall for bonus points. Pop the bubbles holding up a cluster to drop the whole thing.', 'Magpatalbog sa gilid para sa dagdag na puntos. Paputukin ang mga bulang nakakabit sa itaas para bumagsak ang kumpol.')}</p>
    </div>
    <div class="pop-play">
      <div class="pop-frame">
        <button type="button" ref={board} class="pop-board" disabled={!playing}
          aria-label={tr('Shoot', 'Tumira') + ' · ' + prediction}
          aria-describedby="pop-keys"
          onPointerDown={e => {
            if (flying || e.button !== 0 || !e.isPrimary) return
            contact.current = e.pointerId
            e.currentTarget.setPointerCapture(e.pointerId)
            aim(point(e))
          }}
          onPointerMove={e => { if (!flying && (contact.current === e.pointerId || e.pointerType === 'mouse' && !e.buttons)) aim(point(e)) }}
          onPointerCancel={() => { contact.current = undefined }}
          onPointerUp={e => {
            if (e.pointerId !== contact.current) return
            contact.current = undefined
            const r = e.currentTarget.getBoundingClientRect()
            if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) fire(point(e))
          }}
          onClick={e => { if (!e.detail) fire(angle) }}>
          <svg viewBox={'0 0 '+width+' '+height} aria-hidden="true" class="pop-scene">
            <BubbleDefs/>
            <Coast level={level}/>
            {cells.map(i => game.board[i] ? <Orb key={i} n={game.board[i]} {...center(i)}/> : null)}
            {!flying && playing && <Guide {...target} good={clears > 0}/>}
            <Cannon angle={angle}/>
            <g ref={ball}><Orb n={active} {...muzzle}/></g>
            {impact && <g class="pop-impact"><Orb n={impact.n} x={impact.x} y={impact.y}/></g>}
            {effect && !still() && <Splash key={effect.id} effect={effect}/>}
          </svg>
          {effect && effect.shot.points > 0 && <span key={effect.id} aria-hidden="true" class="pop-points">+{effect.shot.points}</span>}
        </button>
        {!playing && <div class="pop-end">
          <h2>{won ? tr('Island clear!', 'Tapos na ang isla!') :
            shots ? tr('Over the line!', 'Lampas sa linya!') : tr('Out of shots!', 'Wala nang tira!')}</h2>
          <p>{tr('Score','Puntos')} · {score}</p>
          <button type="button" class="pop-next" ref={proceed} onClick={restart}>
            {won ? tr('Next level', 'Susunod na antas') : tr('Try again', 'Subukan muli')}
          </button>
        </div>}
      </div>
      <div class="pop-actions">
        <button type="button" class="pop-swap" aria-label={tr('Swap', 'Palit') + ' · ' + name(next)}
          aria-disabled={!playing || armed || next === current} onClick={swap}>
          <svg viewBox="-21 -21 42 42" aria-hidden="true"><Orb n={next}/></svg>
          {tr('Swap','Palit')}
        </button>
        <button type="button" class="pop-aim" aria-label={tr('Aim left','Itutok sa kaliwa')} onClick={() => adjust(-1)} disabled={!playing}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12 15 19"/></svg>
        </button>
        <button type="button" class="pop-fire" onClick={() => fire(angle)} disabled={!playing}>{tr('Fire','Tira')}</button>
        <button type="button" class="pop-aim" aria-label={tr('Aim right','Itutok sa kanan')} onClick={() => adjust(1)} disabled={!playing}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 16 12 9 19"/></svg>
        </button>
        <button type="button" class="pop-charge" onClick={burst} aria-pressed={armed} aria-disabled={power < capacity || !playing}>
          <span>{power === capacity ? '✷' : power + '/' + capacity}</span>{tr('Burst','Sabog')}
        </button>
      </div>
      <span class="ml-sr" id="pop-keys">{tr('Use arrows to aim and Space to shoot. S swaps. B toggles Burst.', 'Gamitin ang mga arrow para itutok at Space para tumira. S para magpalit. B para sa Sabog.')}</span>
      {!saved && <p role="alert">{tr('Progress will only last until you close the game.', 'Hindi mai-save ang laro kapag isinara mo ito.')}</p>}
    </div>
    {victory.open && <Victory theme="island" victory={victory} title={tr('Whale done!', 'Ang galing!')}
      achievement={tr('Island ' + (level + 1) + ' cleared!', 'Tapos ang Isla ' + (level + 1) + '!')}
      reward={'+' + (score - game.startScore).toLocaleString('en-US') + tr(' points', ' puntos')}
      action={tr('Next level', 'Susunod na antas')} next={restart} dismiss={() => proceed.current?.focus()}
      sound={sound} toggle={toggleSound}><Whale/></Victory>}
    <dialog class="ml-dialog" ref={help} aria-labelledby="pop-rules">
      <h2 id="pop-rules">{tr('How to play','Paano maglaro')}</h2>
      <ol>
        <li>{tr('Tap to shoot, or hold to aim and release to fire. Slide outside the board to cancel. You can also use the arrow buttons and Fire.', 'I-tap para tumira, o pindutin para itutok at bitawan para tumira. Ilabas sa pisara para kanselahin. Puwede ring gamitin ang mga arrow at Tira.')}</li>
        <li>{tr('Connect three or more matching shapes. A check mark means a pop. Clear the board before you run out of shots or cross the dashed line.', 'Pagdikitin ang tatlo o higit pang magkakaparehong hugis. Kapag may tsek, puputok ang mga bula. Ubusin ang mga bula bago maubusan ng tira o lumampas sa linya.')}</li>
        <li>{tr('Swap trades your shot for the next bubble. Clear 10 bubbles to unlock Burst. Select it before shooting to blast adjacent bubbles of any shape.', 'Piliin ang Palit para gamitin ang susunod na bula. Magtanggal ng 10 bula para sa Sabog. Piliin ito bago tumira para pasabugin ang mga katabing bula kahit iba ang hugis.')}</li>
        <li>{tr('Drop hanging clusters, bounce off walls and pop on consecutive shots to score up to a 5× combo. Unused shots earn 25 points each.', 'Magpabagsak ng mga kumpol, magpatalbog sa gilid at sunod-sunod na magpaputok para sa hanggang 5× na combo. May 25 puntos bawat natirang tira.')}</li>
        <li>{tr('On the board, use left and right arrows to aim, Space or Enter to fire, S to swap and B for Burst.', 'Sa pisara, gamitin ang kaliwa at kanang arrow para itutok, Space o Enter para tumira, S para magpalit at B para sa Sabog.')}</li>
      </ol>
      <button type="button" class="btn" onClick={() => help.current?.close()}>{tr('Got it','Sige')}</button>
    </dialog>
  </section>
}
