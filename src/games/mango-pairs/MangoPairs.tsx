import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Cat, Mango } from '../../Art'
import { Icon } from '../../Sketch'
import { useCopy } from '../../Language'
import { words } from '../word-trails/words'
import { advance, basket, complete, deal, earned, restore, size, savedKey, turn, victory as basketFull } from './game'
import { useVictory, Victory } from '../Victory'
import { CardDance } from './CardDance'
import css from './pairs.css?inline'

type Media = {
  picture: (id: string) => string
  voice: (word: string, lang: 'en' | 'fil') => string
}
type Pick = { id: number; kind: 'picture' | 'word' }

export default function MangoPairs(media: Media) {
  const { lang } = useCopy()
  return <><style>{css}</style><Table key={lang} {...media}/></>
}

function Table({ picture, voice }: Media) {
  const { tr, lang } = useCopy()
  const key = savedKey(lang)
  const [game, setGame] = useState(() => {
    try { return restore(localStorage.getItem(key)) } catch { return deal() }
  })
  const [saved, setSaved] = useState(true)
  // Leave room for the last card to say its name before the duet.
  const victory = useVictory([
    [.76, 523, .24], [.91, 659, .26], [1.09, 523, .25], [1.24, 659, .27],
    [1.49, 784, .22], [1.65, 988, .28], [1.86, 659, .55], [1.86, 1047, .55],
  ], 'triangle')
  const [pick, select] = useState<Pick>()
  const [miss, mismatch] = useState<Pick>()
  const [pair, matched] = useState<number>()
  const [study, peek] = useState(false)
  const [sound, setSound] = useState(() => {
    try { return localStorage.getItem('mm.pairs.mute') !== '1' } catch { return true }
  })
  const [failed, setFailed] = useState(false)
  const player = useRef<HTMLAudioElement>(null)
  const help = useRef<HTMLDialogElement>(null)
  const primary = useRef<HTMLButtonElement>(null)
  const guide = useRef<HTMLDivElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)
  const { round, found, moves, preview, best } = game
  const done = complete(game)
  const won = basketFull(game)
  const open = preview || study
  const count = basket(round) * words.length + earned(round) + found.length
  const word = (id: number) => words[id][lang === 'fil' ? 1 : 0]

  useLayoutEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(game)); setSaved(true) } catch { setSaved(false) }
  }, [game])
  useLayoutEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    const button = done ? primary.current : board.current?.querySelector<HTMLButtonElement>('button:not(.mp-matched)')
    button?.focus({ preventScroll: true })
    // Show the score and instructions when there is room above the cards.
    if (!done) guide.current?.scrollIntoView({ block:'nearest', inline:'nearest' })
    button?.scrollIntoView({ block:'nearest', inline:'nearest' })
  }, [done, round, open])
  useLayoutEffect(() => {
    const audio = player.current
    return () => audio?.pause()
  }, [])
  function hear(id: number) {
    const audio = player.current
    if (!audio || !sound) return
    audio.pause()
    setFailed(false)
    audio.src = voice(word(id), lang)
    audio.play().catch(error => { if (error.name !== 'AbortError') setFailed(true) })
  }
  function toggle() {
    if (sound) player.current?.pause()
    setSound(!sound)
    setFailed(false)
    try { localStorage.setItem('mm.pairs.mute', sound ? '1' : '0') } catch { /* Session only. */ }
  }
  function clear() {
    select(undefined)
    mismatch(undefined)
    matched(undefined)
  }
  function choose(next: Pick) {
    hear(next.id)
    if (open || found.includes(next.id)) return
    if (miss || !pick || pick.kind === next.kind) {
      clear()
      select(next)
      return
    }
    const result = next.kind === 'word' ? turn(game, pick.id, next.id) : turn(game, next.id, pick.id)
    setGame(result)
    if (pick.id !== next.id) mismatch(next)
    else {
      clear()
      matched(next.id)
      if (complete(result)) victory.start(sound)
    }
  }
  function action() {
    player.current?.pause()
    setFailed(false)
    clear()
    if (miss) return
    moveFocus.current = true
    if (done) setGame(advance(game))
    else if (preview) setGame({ ...game, preview: false })
    else peek(!study)
  }
  function prompt() {
    if (won) return tr('A full basket! 36 matches!', 'Punô na ang basket! 36 na pares!')
    if (done) return tr('Every pair matched!', 'Naitugma mo ang lahat!')
    if (miss) return tr('Try again. Pick another card.', 'Subukang muli. Pumili ng ibang kard.')
    if (open && !sound) return tr('Remember which cards go together.', 'Tandaan ang magkapares na kard.')
    if (open) return tr('Remember the pairs. Tap a card to hear it.', 'Tandaan ang mga pares. I-tap ang kard para marinig ito.')
    if (pick) return pick.kind === 'picture' ? tr('Find the matching word.', 'Hanapin ang katugmang salita.') :
      tr('Find the matching picture.', 'Hanapin ang katugmang larawan.')
    if (pair !== undefined) return word(pair).toUpperCase() + tr(' matches! +1 mango', ' · Tama! +1 mangga')
    return tr('Turn over a picture and a word.', 'Magbukas ng larawan at salita.')
  }

  function tray(kind: Pick['kind']) {
    const image = kind === 'picture'
    const title = image ? tr('Pictures', 'Mga larawan') : tr('Words', 'Mga salita')
    const name = image ? tr('Picture', 'Larawan') : tr('Word', 'Salita')
    const items = image ? game.pictures : game.labels
    return <div class={'mp-tray mp-' + kind} role="group" aria-label={title}>
      <div class="mp-category" aria-hidden="true"><Icon n={image ? 'picture' : 'book'}/>{title}</div>
      <div class="mp-grid">
        {items.map((id, i) => {
          const fixed = found.includes(id)
          const chosen = (pick?.kind === kind && pick.id === id) || (miss?.kind === kind && miss.id === id)
          const visible = open || fixed || chosen
          const state = fixed ? tr(', matched', ', magkatugma') : chosen && miss ? tr(', try again', ', subukang muli') : ''
          const label = name + ' ' + (i + 1) + ', ' + (visible ? word(id) + state : tr('face down', 'nakataob'))
          return <button type="button" key={id}
            class={'mp-card' + (visible ? ' mp-up' : '') + (fixed ? ' mp-matched' : '') + (chosen ? miss ? ' mp-miss' : ' mp-chosen' : '')}
            aria-label={label} aria-pressed={open || fixed ? undefined : chosen} onClick={() => choose({ id, kind })}>
            <span class="mp-face" aria-hidden="true" key={visible ? 'front' : 'back'}>
              {visible ? image ? <img src={picture(words[id][0])} alt="" draggable={false}/> :
                <b class={'mp-length-' + word(id).length}>{word(id)}</b> :
                <span class="mp-back">{image ? <Icon n="picture"/> : 'Aa'}</span>}
              {fixed ? <span class="mp-mark"><Icon n="check"/></span> :
                visible && miss ? <span class="mp-mark"><Icon n="close"/></span> :
                visible && sound ? <span class="mp-speak"><Icon n="speaker"/></span> : null}
            </span>
          </button>
        })}
      </div>
    </div>
  }
  return <section class={'mp' + (size(round) >= 6 ? ' mp-big' : '')} aria-labelledby="mp-title">
    <audio ref={player} preload="none"/>
    <div class="mp-guide" ref={guide}>
      <div class="mp-heading">
        <div class="mp-fan" aria-hidden="true">
          <span><Mango size={56}/></span><span>{tr('mango','mangga')}</span><Cat full size={120}/>
        </div>
        <h1 id="mp-title">Mango Pairs</h1>
        <button type="button" class="mp-help" aria-label={tr('How to play','Paano maglaro')} aria-haspopup="dialog" onClick={() => help.current?.showModal()}>?</button>
      </div>
      <dl class="mp-score">
        <div><dt>{tr('Round','Laro')}</dt><dd>{round + 1}</dd></div>
        <div><dt>{tr('Turns','Subok')}</dt><dd>{moves}</dd></div>
        <div><dt>{tr('Mangoes','Mangga')}</dt><dd><Mango size={25}/>{count}</dd></div>
      </dl>
      <p role="status" aria-atomic="true" class="mp-prompt">
        {prompt()}
        {pick && <span class="ml-sr">{' ' + word(pick.id)}{miss && ', ' + word(miss.id)}</span>}
        {done && <span class="ml-sr">{' ' + count + tr(' mangoes',' mangga')}</span>}
      </p>
      {won && <p class="mp-record">{tr('Fewest turns', 'Pinakakaunting subok')} · {best}</p>}
    </div>
    <div class="mp-board" ref={board}>
      {tray('picture')}
      {tray('word')}
      <div class="mp-tools">
        <button type="button" class="mp-audio" aria-pressed={sound} onClick={toggle}>
          <Icon n="speaker"/>{sound ? tr('Sound on','May tunog') : tr('Sound off','Walang tunog')}
        </button>
        <button type="button" class="mp-action" ref={primary} onClick={action}>
          {done ? tr('Next round','Susunod na laro') :
            preview ? tr('Flip & play', 'Itago at maglaro') : study ? tr('Keep playing', 'Ipagpatuloy') :
            miss ? tr('Turn back over', 'Itaob muli') : tr('Peek', 'Silipin')}
          <Icon n={miss ? 'replay' : done || open ? 'next' : 'picture'}/>
        </button>
      </div>
      {failed && <p role="status">{tr('Audio unavailable. You can still match the cards.', 'Walang audio. Puwede pa ring itugma ang mga kard.')}</p>}
      {!saved && <p role="alert">{tr('Progress is only available until you close the game.', 'Hindi mai-save ang laro kapag isinara mo ito.')}</p>}
    </div>
    {victory.open && pair !== undefined && <Victory theme="cards" victory={victory}
      title={tr('All paired up!', 'Magkapares!')}
      achievement={tr('Round ' + (round + 1) + ' complete!', 'Tapos ang Laro ' + (round + 1) + '!')}
      reward={won ? tr('Basket full! 36 mangoes!', 'Punô ang basket! 36 na mangga!') :
        found.length + tr(' pairs · +', ' pares · +') + found.length + tr(' mangoes', ' mangga')}
      action={tr('Next round', 'Susunod na laro')} next={action} dismiss={() => primary.current?.focus()}
      sound={sound} toggle={toggle}>
      <CardDance picture={picture(words[pair][0])} word={word(pair)}/>
    </Victory>}
    <dialog ref={help} class="ml-dialog" aria-labelledby="mp-instructions">
      <h2 id="mp-instructions">{tr('How to play', 'Paano maglaro')}</h2>
      <ol>
        <li>{tr('Look at the cards. Tap to hear the words, then choose Flip & play.', 'Tingnan ang mga kard. I-tap para marinig ang salita. Piliin ang Itago at maglaro.')}</li>
        <li>{tr('Turn over one picture and one word. You can start with either. Use Tab and Enter or Space on a keyboard.', 'Buksan ang isang larawan at isang salita sa kahit anong ayos. Sa keyboard, gamitin ang Tab at Enter o Space.')}</li>
        <li>{tr('Each match earns a mango. If they don’t match, choose another card to try again. Peek whenever you need a reminder.', 'May mangga sa bawat tamang pares. Kapag mali, pumili ulit ng kard. Puwedeng sumilip anumang oras.')}</li>
        <li>{tr('Every 36 matches fills a basket. Later rounds start face down and grow to 12 pairs. Try to fill a basket in fewer turns!', 'Bawat 36 na pares ay pupuno ng basket. Sa susunod na mga laro, nakataob ang mga kard at dadami hanggang 12 pares.')}</li>
      </ol>
      <button type="button" class="btn" onClick={() => help.current?.close()}>{tr('Got it', 'Sige')}</button>
    </dialog>
  </section>
}
