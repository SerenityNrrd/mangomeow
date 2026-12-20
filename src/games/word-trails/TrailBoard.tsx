import { useRef, useState } from 'preact/hooks'
import type { JSX } from 'preact'
import { useCopy } from '../../Language'
import { extend, type Puzzle } from './puzzle'

type Props = {
  board: Puzzle
  path: number[]
  suggested: number
  onPath: (path: number[], final: boolean) => void
  onInvalid: () => void
  done: boolean
}
type Stroke = { id: number; x: number; y: number; start: number; before: number[]; path: number[]; dragged: boolean }

export function TrailBoard({ board, path, suggested, onPath, onInvalid, done }: Props) {
  const { tr } = useCopy()
  const { size, letters } = board
  const [cursor, setCursor] = useState(0)
  const stroke = useRef<Stroke>()
  const grid = useRef<HTMLDivElement>(null)
  const col = (i: number) => i % size
  const row = (i: number) => Math.floor(i / size)
  function tap(i: number, current: number[]) {
    if (done) return
    const step = current.indexOf(i)
    if (step >= 0) return onPath(current.slice(0, step === current.length - 1 ? step : step + 1), true)
    const next = extend(board, current, i)
    if (next === current) onInvalid()
    else onPath(next, true)
  }
  function key(e: JSX.TargetedKeyboardEvent<HTMLButtonElement>, i: number) {
    let next = i
    switch (e.key) {
      case 'ArrowRight': if (col(i) < size - 1) next++; break
      case 'ArrowLeft': if (col(i)) next--; break
      case 'ArrowDown': if (row(i) < size - 1) next += size; break
      case 'ArrowUp': if (row(i)) next -= size; break
      case 'Home': next = i - col(i); break
      case 'End': next = i - col(i) + size - 1; break
      case 'Escape': if (!done) onPath([], true); break
      case 'Backspace': if (!done) onPath(path.slice(0, -1), true); break
      default: return
    }
    e.preventDefault()
    if (next !== i) grid.current?.querySelectorAll('button')[next].focus()
  }
  function down(e: JSX.TargetedPointerEvent<HTMLButtonElement>, i: number) {
    if (done || !e.isPrimary || e.button !== 0 || stroke.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const trail = path.length ? path : [i]
    stroke.current = { id: e.pointerId, x: e.clientX, y: e.clientY, start: i, before: path, path: trail, dragged: false }
    if (!path.length) onPath(trail, false)
  }
  function trace(e: JSX.TargetedPointerEvent<HTMLDivElement>) {
    const s = stroke.current
    if (!s || s.id !== e.pointerId) return
    const rect = e.currentTarget.getBoundingClientRect()
    const cell = rect.width / size
    const dx = e.clientX - s.x, dy = e.clientY - s.y
    // Sample the segment so fast straight swipes include the middle letters.
    const count = Math.ceil(Math.hypot(dx, dy) * 4 / cell)
    for (let n = 1; n <= count; n++) {
      const x = (s.x + dx * n / count - rect.left) / cell
      const y = (s.y + dy * n / count - rect.top) / cell
      if (x < 0 || y < 0 || x >= size || y >= size || Math.hypot(x % 1 - .5, y % 1 - .5) > .45) continue
      const i = Math.floor(y) * size + Math.floor(x)
      if (!s.dragged) {
        if (i === s.start) continue
        if (s.before.length && s.start !== s.before[s.before.length - 1]) {
          const start = extend(board, s.before, s.start)
          s.path = start === s.before ? [s.start] : start
        }
        s.dragged = true
      }
      s.path = s.path[s.path.length - 2] === i ? s.path.slice(0, -1) : extend(board, s.path, i)
    }
    s.x = e.clientX
    s.y = e.clientY
    if (s.path !== path) onPath(s.path, false)
  }
  function finish(e: JSX.TargetedPointerEvent<HTMLDivElement>) {
    const s = stroke.current
    if (!s || s.id !== e.pointerId) return
    trace(e)
    stroke.current = undefined
    const rect = e.currentTarget.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) onPath(s.before, false)
    else if (s.dragged) onPath(s.path, true)
    else tap(s.start, s.before)
  }
  function cancel(e: PointerEvent) {
    const s = stroke.current
    if (s?.id !== e.pointerId) return
    stroke.current = undefined
    onPath(s.before, false)
  }

  return <div class="wt-frame">
    <p id="wt-keys" class="ml-sr">{tr('Use arrows to move. Space or Enter picks a letter. Backspace undoes one step. Escape clears the trail.', 'Gamitin ang mga arrow para lumipat. Space o Enter para pumili. Backspace para bumalik. Escape para mag-alis ng lahat.')}</p>
    <div class="wt-grid" ref={grid} style={{ '--size': size }} role="group" aria-label={tr('Letter board', 'Mga titik')} aria-describedby="wt-keys"
      onPointerMove={trace} onPointerUp={finish} onPointerCancel={cancel} onLostPointerCapture={cancel} onContextMenu={e => e.preventDefault()}>
      {letters.map((letter, i) => {
        const step = path.indexOf(i)
        const note = step >= 0 ? tr(', step ', ', hakbang ') + (step + 1) : suggested === i ? tr(', hint', ', pahiwatig') : ''
        return <button type="button" key={i} class={'wt-cell' + (i === suggested ? ' wt-hinted' : '')}
          aria-label={letter + tr(', row ', ', hanay ') + (row(i) + 1) + tr(', column ', ', kolum ') + (col(i) + 1) + note}
          aria-pressed={step >= 0} aria-disabled={done || undefined} tabIndex={!done && cursor === i ? 0 : -1}
          onFocus={() => setCursor(i)} onKeyDown={e => key(e, i)} onPointerDown={e => down(e, i)}
          onClick={e => { if (!e.detail) tap(i, path) }}>
          <span aria-hidden="true">{letter}{step >= 0 && <small>{step + 1}</small>}{suggested === i && <small>★</small>}</span>
        </button>
      })}
      <svg viewBox={'0 0 ' + size * 100 + ' ' + size * 100} aria-hidden="true">
        {path.slice(1).map((to, i) => {
          const from = path[i], dx = col(to) - col(from), dy = row(to) - row(from)
          return <path d={`M${col(from) * 100 + 50 + dx * 32} ${row(from) * 100 + 50 + dy * 32}l${dx * 36} ${dy * 36}`}/>
        })}
      </svg>
    </div>
  </div>
}
