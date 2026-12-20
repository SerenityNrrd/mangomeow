import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { Drawing, Mango } from '../../Art'
import { useCopy } from '../../Language'
import { Icon } from '../../Sketch'
import { Board, TileValue } from './Board'
import { column, FINISH, goal, harvest, hint, merge, newGame, restore, reward, row, SAVE_KEY, total } from './game'
import { apkPath } from './download'
import './mango-links.css'

function loadGame() {
  try { return restore(localStorage.getItem(SAVE_KEY)) } catch { return newGame() }
}

function Zora() {
  return <div class="ml-zora" aria-hidden="true">
    <svg viewBox="0 0 340 210" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.5">
      <path fill="var(--leaf-soft)" stroke="none" d="M54 178C2 139 45 42 116 36S241-2 281 61C317 118 294 165 230 178Z"/>
      <path stroke-dasharray="5 7" d="M51 152Q12 122 25 102C44 74 68 128 34 119Q11 112 38 69M267 142Q342 139 298 72"/>
      <g fill="var(--sun)" stroke="#173e39" stroke-linejoin="round">
        <path d="M277 25L281 39L295 44L281 48L276 62L272 48L258 44L272 39Z"/>
        <path d="M60 142L64 153L74 156L64 159L60 171L57 159L46 156L57 153Z"/>
      </g>
      <path d="M303 157l12 5m-20 5 8 9M78 65l-10-7m18-1-4-13"/>
    </svg>
    <Mango size={54}/>
    <Drawing name="typing"/>
  </div>
}

function Score({ score, best, target }: { score: number; best: number; target: number }) {
  const { tr } = useCopy()
  return <dl class="ml-scores">
    <div><dt>{tr('Score', 'Puntos')}</dt><dd class={score > 99999 ? 'ml-long' : ''}>{score.toLocaleString('en-US')}</dd></div>
    <div><dt>{tr('Best', 'Rekord')}</dt><dd class={best > 99999 ? 'ml-long' : ''}>{best.toLocaleString('en-US')}</dd></div>
    <div><dt>{tr('Goal', 'Mithiin')}</dt><dd><Mango size={26}/><span aria-hidden="true"><TileValue value={target}/></span><span class="ml-sr">{target}</span></dd></div>
  </dl>
}

export default function MangoLinks({ standalone = false }: { standalone?: boolean } = {}) {
  const { tr } = useCopy()
  const [game, setGame] = useState(loadGame)
  const [path, setPath] = useState<number[]>([])
  const [suggested, setSuggested] = useState<number[]>([])
  const [notice, setNotice] = useState<'hint' | 'undo' | 'invalid' | 'merged' | null>(null)
  const [last, setLast] = useState<ReturnType<typeof merge>>(null)
  const [storageError, setStorageError] = useState(false)
  const help = useRef<HTMLDialogElement>(null)
  const restart = useRef<HTMLDialogElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const { board, score } = game.round
  const value = reward(total(board, path))
  const won = board.includes(FINISH)
  const ready = path.length > 1
  const count = harvest(board)

  useLayoutEffect(() => {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(game)) } catch { setStorageError(true) }
  }, [game])

  useLayoutEffect(() => {
    if (won) stage.current?.querySelector('button')?.focus()
  }, [won])

  function select(chain: number[]) {
    setSuggested([])
    setNotice(null)
    setPath(chain)
  }

  function focusBoard(i?: number) {
    const sel = i === undefined ? '[tabindex="0"]' : '[data-index="' + i + '"]'
    stage.current?.querySelector<HTMLButtonElement>('.ml-tile' + sel)?.focus({ preventScroll: true })
  }

  function commit(chain: number[]) {
    const move = merge(game, chain)
    if (!move) return
    select([])
    setLast(move)
    setGame(move.next)
    setNotice('merged')
    focusBoard(move.mixed ? 0 : move.destination)
  }

  function undo() {
    if (!game.previous) return
    select([])
    setLast(null)
    setGame({ round: game.previous, best: game.best })
    setNotice('undo')
    focusBoard()
  }

  function fresh() {
    restart.current?.close()
    select([])
    setLast(null)
    setGame(newGame(game.best, true))
    requestAnimationFrame(() => focusBoard(0))
  }

  function showHint() {
    const pair = hint(board)
    setSuggested(pair)
    setNotice('hint')
    focusBoard(pair[0])
  }

  const hintText = suggested.length ? tr('Row and column ', 'Hanay at kolum ') +
    suggested.map(i => (row(i) + 1) + ', ' + (column(i) + 1)).join(tr(' and ', ' at ')) : ''
  const tail = board[path[path.length - 1]]
  function tip() {
    if (won) return tr('You earned all 15 mangoes!', 'Nakuha mo ang 15 mangga!')
    if (notice === 'undo') return tr('Last move undone.', 'Ibinalik ang dating ayos.')
    if (notice === 'hint') return tr('Link the two outlined ', 'Pagdugtungin ang dalawang minarkahang ') + board[suggested[0]] + '.'
    if (notice === 'invalid') return ready
      ? tr('Choose a neighbor worth ', 'Pumili ng katabing ') + tail + tr(' or ', ' o ') + tail * 2 + '.'
      : tr('Choose a matching neighbor.', 'Pumili ng katabing kapareho.')
    if (notice === 'merged' && last && game.previous) {
      const gain = count - harvest(game.previous.board)
      const text = tr('Made ', 'Nakabuo ng ') + last.value + '!'
      if (last.mixed) return text + tr(' Shuffled for a new pair.', ' Hinalo para may bagong pares.')
      return text + (gain ? ' +' + gain + tr(gain === 1 ? ' mango!' : ' mangoes!', ' mangga!') : '')
    }
    if (ready) return tr('Keep linking or merge for ', 'Ituloy o pagsamahin para sa ') + value + '.'
    if (path.length) return tr('Find a neighboring ', 'Pumili ng katabing ') + tail + '.'
    return tr('Link two matching neighbors to start.', 'Magsimula sa dalawang magkatabing magkapareho.')
  }

  return <section class="ml-game" aria-labelledby="ml-title">
    <div class="ml-guide">
      <div class="ml-heading">
        <Zora/>
        <div><h1 id="ml-title">Mango Links</h1>
          <p class="ml-byline">{tr('with Zora', 'kasama si Zora')}</p>
        </div>
        <button type="button" class="ml-help" aria-haspopup="dialog" onClick={() => help.current?.showModal()}>
          <span aria-hidden="true">?</span><span>{tr('How to play', 'Paano maglaro')}</span>
        </button>
      </div>
      <Score score={score} best={game.best} target={goal(board)}/>
      <p role="status" aria-atomic="true" class="ml-tip">
        {tip()}
        <span class="ml-sr">{hintText}</span>
      </p>
    </div>
    <div ref={stage} class="ml-stage">
      {won ? <div class="ml-win">
        <Mango size={90}/><h2>{tr('A full basket!', 'Puno na ang basket!')}</h2>
        <p>{tr('You made ', 'Nakabuo ka ng ')}{FINISH.toLocaleString('en-US')}!</p>
        <button type="button" class="btn" onClick={fresh}>{tr('Play again', 'Maglaro muli')}</button>
      </div> : <>
        <Board board={board} path={path} suggested={suggested} select={select} commit={commit}
          move={last && !last.mixed ? { ...last, score } : undefined}
          invalid={() => setNotice('invalid')}/>
        <div class="ml-tools">
          {path.length ? <>
            <button type="button" onClick={() => { select([]); focusBoard() }}><Icon n="close"/>{tr('Clear', 'Alisin')}</button>
            <button type="button" disabled={!ready} class="ml-merge" onClick={() => commit(path)}>
              <Icon n="check"/>{tr('Merge', 'Pagsamahin')}{ready && ' ' + value}
            </button>
          </> : <>
            <button type="button" onClick={showHint}>
              <svg class="draw-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17C9 14 5 13 5 8.8a7 7 0 1 1 14 0C19 13 15 14 15 17ZM9 20H15M11 23H13"/></svg>
              {tr('Hint', 'Pahiwatig')}
            </button>
            <button type="button" onClick={undo} disabled={!game.previous}>
              <svg class="draw-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3 10L9 16M4 10H14Q21 10 21 15Q21 20 15 20H12"/></svg>
              {tr('Undo', 'Ibalik')}
            </button>
            <button type="button" aria-haspopup="dialog" onClick={() => restart.current?.showModal()}><Icon n="replay"/>{tr('New game', 'Bagong laro')}</button>
          </>}
        </div>
      </>}
      <p class="ml-basket"><Mango size={23}/>{count} / 15 {tr('mangoes', 'mangga')}</p>
      {storageError && <p role="alert">{tr('Storage is unavailable. This game only lasts until you close the page.', 'Hindi mai-save ang laro. Mawawala ito kapag isinara mo ang pahina.')}</p>}
      {!standalone && import.meta.env.MODE !== 'classroom' && <div class="ml-download noprint">
        <a class="btn" href={apkPath} download aria-describedby="ml-apk-note">
          <Icon n="download"/>{tr('Download Android APK', 'I-download ang Android APK')}
        </a>
        <p id="ml-apk-note">{tr('Test version', 'Pansubok na bersyon')} · 830 KB<br/>
          {tr('The app saves your game separately.', 'Hiwalay ang naka-save na laro sa app.')}
        </p>
      </div>}
    </div>
    <dialog class="ml-dialog" ref={help} aria-labelledby="ml-help-title">
      <h2 id="ml-help-title">{tr('How to play', 'Paano maglaro')}</h2>
      <div class="ml-example" role="img" aria-label={tr('2 plus 2 plus 4 plus 8 makes 16', '2 dagdagan ng 2, 4 at 8 ay 16')}>
        {[2, 2, 4, 8, 16].map((n, i) => <>{i === 4 && <Icon n="next"/>}<b data-tone={Math.log2(n)-1}>{n}</b></>)}
      </div>
      <ol>
        <li>{tr('Drag through two equal numbers that touch. Diagonals count too.', 'Idaan ang daliri sa dalawang magkatabing magkapareho. Puwede ring pahilis.')}</li>
        <li>{tr('Keep going with the same number or double the last one. Slide back to shorten the link.', 'Ituloy sa katulad o doble ng huling bilang. Bumalik para paikliin ang dugtong.')}</li>
        <li>{tr('Lift your finger to merge. Or tap numbers one by one, then tap Merge.', 'Iangat ang daliri para pagsamahin. Puwede ring pindutin ang mga bilang isa-isa, saka piliin ang Pagsamahin.')}</li>
      </ol>
      <p>{tr('Add the numbers. If the sum falls between two powers of 2, move up to the next one. For example, 12 becomes 16.', 'Pagsamahin ang mga bilang. Kung ang sagot ay nasa pagitan ng dalawang power ng 2, itaas sa susunod. Halimbawa, ang 12 ay magiging 16.')}</p>
      <p>{tr('Earn a mango at 64 and each time the goal doubles. After 8,192, tiles use powers of 2. Fill the basket at 2²⁰.', 'Kumuha ng mangga sa 64 at tuwing dodoble ang mithiin. Pagkatapos ng 8,192, power ng 2 ang makikita. Mapupuno ang basket sa 2²⁰.')}</p>
      <p>{tr('Use arrow keys to move, Enter or Space to pick, Backspace to go back, and Escape to clear. Pick the last tile again to merge.', 'Gamitin ang mga arrow para lumipat, Enter o Space para pumili, Backspace para bumalik at Escape para alisin ang pinili. Piliin ulit ang huling bilang para pagsamahin.')}</p>
      <button class="btn" type="button" onClick={() => help.current?.close()}>{tr('Got it', 'Sige')}</button>
    </dialog>
    <dialog class="ml-dialog" ref={restart} aria-labelledby="ml-new-title">
      <h2 id="ml-new-title">{tr('Start a new game?', 'Magbagong laro?')}</h2>
      <p>{tr('This board and score will reset. Your best score stays.', 'Mabubura ang mga bilang at puntos. Mananatili ang rekord mo.')}</p>
      <div class="ml-tools">
        <button type="button" onClick={() => restart.current?.close()}>{tr('Keep playing', 'Ituloy')}</button>
        <button type="button" class="ml-merge" onClick={fresh}>{tr('New game', 'Bagong laro')}</button>
      </div>
    </dialog>
  </section>
}
