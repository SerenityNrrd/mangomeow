import { useRef, useState } from 'preact/hooks'
import type { JSX } from 'preact'
import { useCopy } from '../../Language'
import { COLS, ROWS, column, row, canLink, tileText } from './game'

interface Props {
  board: number[]
  shift: number
  path: number[]
  suggested: number[]
  move?: { falls: number[]; destination: number; score: number }
  select: (path: number[]) => void
  commit: (path: number[]) => void
  invalid: () => void
}

interface Stroke {
  id: number
  start: number
  x: number
  y: number
  dragging: boolean
  original: number[]
  trail: number[]
}

export function TileValue({ value, shift = 0 }: { value: number; shift?: number }) {
  const exponent = Math.log2(value) + shift
  return exponent <= 13 ? <>{2 ** exponent}</> : <>2<sup>{exponent}</sup></>
}

export function Board({ board, shift, path, suggested, move, select, commit, invalid }: Props) {
  const { tr } = useCopy()
  const [cursor, setCursor] = useState(0)
  const stroke = useRef<Stroke>()
  const grid = useRef<HTMLDivElement>(null)
  const instruction = tr(
    'Use arrow keys to move. Enter or Space selects. Select the last number again to merge. Backspace goes back one step. Escape clears.',
    'Gamitin ang mga arrow para lumipat. Enter o Space para pumili. Piliin ulit ang huling bilang para pagsamahin. Backspace para bumalik ng isang hakbang. Escape para alisin ang pinili.',
  )
  function tap(i: number, current: number[]) {
    const step = current.indexOf(i)
    if (step < 0 && canLink(board, current, i)) select([...current, i])
    else if (step < 0) invalid()
    else if (step < current.length - 1) select(current.slice(0, step + 1))
    else if (current.length === 1) select([])
    else commit(current)
  }

  function key(e: JSX.TargetedKeyboardEvent<HTMLButtonElement>, i: number) {
    let next = i
    switch (e.key) {
      case 'ArrowRight': if (column(i) < COLS - 1) next++; break
      case 'ArrowLeft': if (column(i)) next--; break
      case 'ArrowDown': if (row(i) < ROWS - 1) next += COLS; break
      case 'ArrowUp': if (row(i)) next -= COLS; break
      case 'Home': next = i - column(i); break
      case 'End': next = i - column(i) + COLS - 1; break
      case 'Escape': select([]); break
      case 'Backspace': select(path.slice(0, -1)); break
      default: return
    }
    e.preventDefault()
    if (next !== i) grid.current?.querySelector<HTMLButtonElement>('[data-index="' + next + '"]')?.focus()
  }

  function down(e: JSX.TargetedPointerEvent<HTMLButtonElement>, i: number) {
    if (!e.isPrimary || e.button !== 0 || stroke.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const trail = !path.length ? [i] : path
    stroke.current = { id: e.pointerId, start: i, x: e.clientX, y: e.clientY, dragging: false, original: path, trail }
    if (!path.length) select(trail)
  }

  // Sample between events, too. Fast swipes can cross a whole cell between frames.
  function trace(e: JSX.TargetedPointerEvent<HTMLDivElement>) {
    const s = stroke.current
    if (!s || e.pointerId !== s.id) return
    const rect = e.currentTarget.getBoundingClientRect()
    const size = rect.width / COLS
    const steps = Math.max(1, Math.ceil(Math.hypot(e.clientX - s.x, e.clientY - s.y) / (size / 4)))
    for (let n = 1; n <= steps; n++) {
      const x = (s.x + (e.clientX - s.x) * n / steps - rect.left) / size
      const y = (s.y + (e.clientY - s.y) * n / steps - rect.top) / size
      if (x < 0 || y < 0 || x >= COLS || y >= ROWS ||
          Math.hypot(x % 1 - .5, y % 1 - .5) > .46) continue
      const i = Math.floor(x) + COLS * Math.floor(y)
      if (i === s.start && !s.dragging) continue
      if (!s.dragging && s.original.length && s.start !== s.original[s.original.length - 1]) {
        s.trail = canLink(board, s.original, s.start) ? [...s.original, s.start] : [s.start]
      }
      s.dragging = true
      if (s.trail[s.trail.length - 2] === i) s.trail = s.trail.slice(0, -1)
      else if (canLink(board, s.trail, i)) s.trail = [...s.trail, i]
    }
    s.x = e.clientX
    s.y = e.clientY
    if (s.dragging && s.trail !== path) select(s.trail)
  }

  function finish(e: JSX.TargetedPointerEvent<HTMLDivElement>) {
    const s = stroke.current
    if (!s || e.pointerId !== s.id) return
    trace(e)
    stroke.current = undefined
    const rect = e.currentTarget.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      select(s.original)
    } else if (!s.dragging) tap(s.start, s.original)
    else if (s.trail.length > 1) commit(s.trail)
    else select(s.trail)
  }

  function cancel(e: PointerEvent) {
    if (stroke.current?.id !== e.pointerId) return
    select(stroke.current.original)
    stroke.current = undefined
  }

  return <div class="ml-frame">
    <p id="ml-keys" class="ml-sr">{instruction}</p>
    <div class="ml-grid" ref={grid} role="group" aria-label={tr('Number board', 'Mga bilang')} aria-describedby="ml-keys"
      onPointerMove={trace} onPointerUp={finish} onPointerCancel={cancel} onLostPointerCapture={cancel}
      onContextMenu={e => e.preventDefault()}>
      {board.map((value, i) => {
        const step = path.indexOf(i)
        const possible = !!path.length && canLink(board, path, i)
        const marked = suggested.includes(i)
        const position = tr('row ' + (row(i) + 1) + ', column ' + (column(i) + 1), 'hanay ' + (row(i) + 1) + ', kolum ' + (column(i) + 1))
        const note = step >= 0 ? tr(', step ', ', hakbang ') + (step + 1) : possible ? tr(', can link', ', puwedeng idugtong') : marked ? tr(', hint', ', pahiwatig') : ''
        const landing = move?.destination === i
        const drop = move?.falls[i] ?? 0
        return <button key={i} type="button" data-index={i} data-tone={(Math.log2(value) - 1) % 8}
          class={'ml-tile' + (marked ? ' ml-hint' : '') + (possible ? ' ml-option' : '')}
          aria-label={tileText(value, shift) + ', ' + position + note} aria-pressed={step >= 0}
          tabIndex={cursor === i ? 0 : -1} onFocus={() => setCursor(i)}
          onPointerDown={e => down(e, i)} onKeyDown={e => key(e, i)}
          onClick={e => { if (e.detail === 0) tap(i, path) }}>
          <span key={move?.score ?? 0} class={'ml-key' + (landing ? ' ml-pop' : drop ? ' ml-fall' : '')}
            style={{ '--drop': -drop }} aria-hidden="true">
            <span class="ml-digit" data-length={tileText(value, shift).length}><TileValue value={value} shift={shift}/></span>
            {step >= 0 && <span class="ml-step">{step + 1}</span>}
          </span>
        </button>
      })}
      {path.length > 1 && <svg class="ml-line" viewBox={`0 0 ${COLS * 100} ${ROWS * 100}`} aria-hidden="true">
        {path.slice(1).map((i, j) => {
          // Connect edges so the line never obscures a digit.
          const start = path[j]
          const dx = column(i) - column(start), dy = row(i) - row(start)
          const x = column(start) * 100 + 50, y = row(start) * 100 + 50
          return <path d={`M${x + dx * 34} ${y + dy * 34}l${dx * 32} ${dy * 32}`}/>
        })}
      </svg>}
    </div>
  </div>
}
