import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Cat, Mango } from '../../Art'
import { Icon } from '../../Sketch'
import { useCopy } from '../../Language'
import { words } from './words'
import { advance, hint, puzzle, restore, roundSize, spell, wordIndex, type Progress } from './puzzle'
import { TrailBoard } from './TrailBoard'
import { useVictory, Victory } from '../Victory'
import { Storybook } from './Storybook'
import styles from './word-trails.css?inline'

const muteKey = 'mm.trails.muted'

type Media = typeof import('./offlineMedia').offlineMedia

export default function WordTrails(media: Media) {
  const { lang } = useCopy()
  return <><style>{styles}</style><Round key={lang} {...media}/></>
}

function Round({ picture, voice }: Media) {
  const { lang, tr } = useCopy()
  const key = 'mm.word-trails.v1.' + lang
  const [progress, setProgress] = useState(() => {
    try { return restore(localStorage.getItem(key)) } catch { return restore(null) }
  })
  const [path, setPath] = useState<number[]>([])
  const [suggested, suggest] = useState(-1)
  const [invalid, setInvalid] = useState(false)
  const [shown, show] = useState(false)
  const [saved, setSaved] = useState(true)
  const [won, win] = useState(false)
  const [silent, setSilent] = useState(false)
  const [music, setMusic] = useState(() => {
    try { return localStorage.getItem(muteKey) !== '1' } catch { return true }
  })
  const victory = useVictory([
    [.1, 392, .52], [.42, 523, .5], [.6, 587, .49], [.78, 659, .54],
    [.96, 784, .55], [1.14, 880, .58], [1.32, 1047, .82], [1.32, 523, .84],
  ])
  const [playing, setPlaying] = useState(false)
  const help = useRef<HTMLDialogElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const started = useRef(false)
  const index = Math.min(progress.solved, words.length - 1)
  const id = wordIndex(index, progress.tour)
  const board = useMemo(() => puzzle(id, lang, progress.tour), [id, lang, progress.tour])
  const [english, filipino] = words[id]
  const word = tr(english, filipino)
  const complete = progress.solved === words.length
  const done = won || complete
  const letters = spell(board, path)
  const wrong = !done && path.length === board.answer.length && letters !== board.answer
  const collected = progress.solved + Number(won)
  const end = collected === words.length
  const total = progress.tour * words.length + collected
  const number = Math.floor((progress.tour * words.length + index) / roundSize) + 1

  const discoveries = victory.open ? Array.from({length: roundSize}, (_, i) => {
    const pair = words[wordIndex(collected - roundSize + i, progress.tour)]
    return tr(pair[0], pair[1])
  }) : []

  function toggleMusic() {
    setMusic(!music)
    try { localStorage.setItem(muteKey, music ? '1' : '0') } catch { /* Session only */ }
  }

  useLayoutEffect(() => {
    if (done && !victory.open) next.current?.focus({ preventScroll: true })
    else if (!done && started.current) {
      stage.current?.querySelector<HTMLButtonElement>('.wt-cell')?.focus({ preventScroll: true })
      stage.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [done, index])

  function save(value: Progress) {
    try { localStorage.setItem(key, JSON.stringify(value)); setSaved(true) } catch { setSaved(false) }
  }
  function update(trail: number[], final: boolean) {
    if (done) return
    setPath(trail)
    setInvalid(false)
    suggest(-1)
    if (final && spell(board, trail) === board.answer) {
      win(true)
      save(advance(progress))
      if ((progress.solved + 1) % roundSize === 0) {
        audio.current?.pause()
        setPlaying(false)
        victory.start(music)
      }
    }
  }
  function proceed() {
    started.current = true
    const value = end ? advance({ ...progress, solved: words.length }) : advance(progress)
    if (end) save(value)
    setProgress(value)
    setPath([])
    suggest(-1)
    show(false)
    win(false)
    setSilent(false)
    setPlaying(false)
    setInvalid(false)
  }
  function helpStep() {
    const solution = hint(board, path)
    if (!solution) update([], false)
    suggest(solution ? solution[path.length] : hint(board, [])![0])
    setInvalid(false)
  }
  function listen() {
    const player = audio.current
    if (!player) return
    setSilent(false)
    player.currentTime = 0
    player.play().catch(e => { if (e.name !== 'AbortError') setSilent(true) })
  }
  function message() {
    if (done) {
      if (end) return tr('All 36 words! A new trail awaits!', '36 na salita! May bagong landas!')
      if (!(collected % roundSize)) return tr('Trail complete! Six mangoes!', 'Tapos na ang landas! Anim na mangga!')
      return tr('You got it! +1 mango', 'Tama! +1 mangga')
    }
    if (wrong) return tr('Try again. Undo a letter or start over.', 'Subukang muli. Magbawas ng titik o ulitin.')
    if (invalid) return tr('Choose a touching letter.', 'Piliin ang katabing titik.')
    if (suggested >= 0) return tr('Follow the star.', 'Sundan ang bituin.')
    return tr('Swipe or tap touching letters.', 'Idaan ang daliri o i-tap ang magkakatabing titik.')
  }

  return <section class={'wt' + (done ? ' wt-won' : '')} aria-labelledby="wt-title">
    <div class="wt-guide">
      <div class="wt-head">
        <Cat full size={84}/>
        <div><h1 id="wt-title">Word Trails</h1><span>{tr('with Mango', 'kasama si Mango')}</span></div>
        <button class="wt-help" type="button" aria-label={tr('How to play', 'Paano maglaro')} aria-haspopup="dialog"
          onClick={() => help.current?.showModal()}>?</button>
      </div>
      <div class="wt-count">
        <span>{tr('Trail ', 'Landas ')}{number}</span>
        <span class="wt-track" aria-label={tr('Word ', 'Salita ')+(index % roundSize + 1)+' / '+roundSize} role="img">
          {Array.from({ length: roundSize }, (_, i) => <i class={i < index % roundSize + Number(done) ? 'picked' : i === index % roundSize ? 'here' : ''}/>)}
        </span>
        <span><Mango size={26}/>{total}<span class="ml-sr">{tr(' mangoes', ' mangga')}</span></span>
      </div>
      <div class="wt-clue">
        <div class="wt-stamp"><img src={picture(english)} alt={word} width={112} height={112}/></div>
        <div>
          <audio key={word} ref={audio} src={voice(word, lang)} preload="none" onPlaying={() => setPlaying(true)}
            onEnded={() => setPlaying(false)} onError={() => { setPlaying(false); setSilent(true) }}/>
          <button type="button" class="wt-listen" onClick={listen}>
            <Icon n="speaker"/>{playing ? tr('Playing…', 'Tumutugtog…') : tr('Hear word', 'Pakinggan')}
          </button>
          <button class="wt-show" type="button" onClick={() => show(!shown)} aria-pressed={shown}>
            {shown ? tr('Hide word', 'Itago ang salita') : tr('Show word', 'Ipakita ang salita')}
          </button>
        </div>
      </div>
      {silent && <p role="status">{tr('Sound unavailable.', 'Walang tunog.')} {board.answer}</p>}
      {shown && !done && <p class="wt-reveal">{board.answer}</p>}
    </div>
    <div class="wt-stage" ref={stage}>
      <div class="wt-answer" aria-hidden="true">
        {[...board.answer].map((c, i) => <b class={!done && letters[i] && c !== letters[i] && wrong ? 'miss' : ''}>{done ? c : letters[i]}</b>)}
      </div>
      <p class="wt-prompt" role="status" aria-atomic="true">
        <span class="ml-sr">{(done ? board.answer : letters).split('').join(' ')}. </span>
        {message()}
        {suggested >= 0 && <span class="ml-sr">{' ' + board.letters[suggested] + tr(', row ', ', hanay ') + (Math.floor(suggested / board.size) + 1) + tr(', column ', ', kolum ') + (suggested % board.size + 1)}</span>}
      </p>
      {complete ? <div class="wt-finish"><Cat full size={145}/><strong>{total} {tr('mangoes', 'mangga')}!</strong></div> :
        <TrailBoard key={index + '-' + progress.tour} board={board} path={path} done={done} suggested={suggested}
          onPath={update} onInvalid={() => setInvalid(true)}/>}
      <div class="wt-tools">
        {done ? <button class="wt-next" type="button" ref={next} onClick={proceed}>
          {collected % roundSize ? tr('Next word', 'Susunod na salita') : tr('Next trail', 'Susunod na landas')}<Icon n="next"/>
        </button> : <>
          <button type="button" onClick={helpStep}><Icon n="sun"/>{tr('Hint', 'Pahiwatig')}</button>
          <button type="button" disabled={!path.length} onClick={() => update(path.slice(0,-1), true)}><Icon n="back"/>{tr('Undo', 'Ibalik')}</button>
          <button type="button" disabled={!path.length} onClick={() => update([], true)}><Icon n="replay"/>{tr('Clear', 'Burahin')}</button>
        </>}
      </div>
      {!saved && <p role="alert">{tr('Couldn’t save on this device.', 'Hindi na-save sa device na ito.')}</p>}
    </div>
    {victory.open && <Victory theme="book" victory={victory} title={tr('Trail star!', 'Ang husay!')}
      achievement={tr('Trail ' + number + ' complete!', 'Tapos ang Landas ' + number + '!')}
      reward={<>{tr('6 words · +6 mangoes', '6 na salita · +6 na mangga')}<span class="ml-sr">. {discoveries.join(', ')}</span></>}
      action={tr('Next trail', 'Susunod na landas')} next={proceed} dismiss={() => next.current?.focus()}
      sound={music} toggle={toggleMusic}><Storybook words={discoveries}/></Victory>}
    <dialog class="ml-dialog" ref={help} aria-labelledby="wt-help-title">
      <h2 id="wt-help-title">{tr('How to play', 'Paano maglaro')}</h2>
      <ol>
        <li>{tr('Look at the picture. Hear the word or choose Show word to read it.', 'Tingnan ang larawan. Pakinggan o ipakita ang salita para mabasa ito.')}</li>
        <li>{tr('Spell it by swiping or tapping letters that touch, even diagonally. Use each tile once.', 'Baybayin ito gamit ang magkakatabing titik, kahit pahilis. Isang beses lang gamitin ang bawat kahon.')}</li>
        <li>{tr('Slide back or tap Undo to change a letter. Hint marks the next letter with a star.', 'Bumalik o pindutin ang Ibalik para palitan ang titik. May bituin ang susunod na titik sa Pahiwatig.')}</li>
        <li>{tr('Use arrow keys and Space or Enter to choose letters. Backspace undoes a step. Escape clears the trail.', 'Gamitin ang mga arrow at Space o Enter para pumili. Backspace para bumalik. Escape para burahin ang lahat.')}</li>
        <li>{tr('Earn a mango for every word. Keep going for bigger boards and trickier paths. Switch languages to play a separate set.', 'May mangga sa bawat salita. Lumalaki ang palaisipan at humihirap ang landas. Baguhin ang wika para sa isa pang laro.')}</li>
      </ol>
      <p><button type="button" aria-pressed={music} onClick={toggleMusic}>
        <Icon n="speaker"/>{tr('Celebration music', 'Musika sa pagdiriwang')}
        <span aria-hidden="true"> · {music ? tr('On', 'May musika') : tr('Off', 'Walang musika')}</span>
      </button></p>
      <button type="button" class="btn" onClick={() => help.current?.close()}>{tr('Got it', 'Sige')}</button>
    </dialog>
  </section>
}
