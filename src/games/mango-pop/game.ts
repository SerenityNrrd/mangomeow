import { levelRandom } from '../random.js'

// Staggered hex grid. A shot travels in board coordinates, independent of screen size.
export const width = 360, height = 448, radius = 20, maxAngle = 68, capacity = 10
export const muzzle = { x: width / 2, y: 406 }
export const saveKey = 'mm.mango-pop.v1'
export const levels = [
  // A space separates rows, 0 is air. Odd rows are offset half a bubble.
  '223311322 23311332 112332211 12011021 200110002',
  '331122133 31322313 220333022 12011021 110010011',
  '442113344 24411332 224431133 02244110 002141300 00033000',
  '112233411 12234411 330440022 34000221 440000011 44000011',
  '334411223 22144233 200114003 13311221 114330422 00444400',
  '551124455 51122445 224113322 32044023 330040033 13000031 110000011',
  '224553322 24155132 144332441 11033011 033004440 02200220 002000200',
  '552241155 13244331 113550322 42055024 440010044 32011023 330000033',
  '335511244 32155424 122331144 44022055 540030051 55000011 150000051',
  '112244533 25124453 255331122 12055334 110225044 02400250 002000500',
  '335114522 33455422 111044055 25033051 255330511 04200240 044000440',
  '552241133 33244155 114552233 01433210 225113544 42055014 440020011 00022000',
]
export type Point = { x: number; y: number }
const rows = 11
const cols = 9
const depth = 10 * cols
const valid = (i: number) => i >= 0 && i < rows * cols && (Math.floor(i / cols) % 2 === 0 || i % cols !== 8)
export const cells = Array.from({ length: rows * cols }, (_, i) => i).filter(valid)
export function center(i: number) {
  const row = Math.floor(i / cols)
  return { x: (1 + 2 * (i % cols) + row % 2) * radius, y: 21 + row * radius * Math.sqrt(3) }
}
const locations = Array.from({ length: rows * cols }, (_, i) => center(i))
const neighbors = locations.map(p => cells.filter(i => {
  const d = Math.hypot(locations[i].x - p.x, locations[i].y - p.y)
  return d > 0 && d < 41
}))
export type Game = {
  level: number; board: number[]; shots: number; current: number; next: number
  power: number; combo: number; score: number; startScore: number; best: number
}
const random = (items: number[]) => items[Math.floor(Math.random() * items.length)]
const colors = (board: number[]) => [...new Set(board.filter(Boolean))]
// Grow new islands from the ceiling. Build in matching clusters, leaving
// channels for bank shots. A retry always has the same starting formation.
function island(level: number) {
  const roll = levelRandom(level * 7919)
  const age = level - levels.length
  const plan: string[] = []
  for (let r = 0; r < 8; r++) {
    const length = cols - r % 2
    let row = ''
    while (row.length < length) {
      const left = length - row.length
      const run = left <= 3 ? left : left === 4 || roll(10) < Math.min(9, 3 + Math.floor(age / 3)) ? 2 : 3
      let color = 1 + roll(5)
      if (+row.slice(-1) === color) color = color % 5 + 1
      row += String(color).repeat(run)
    }
    // Rows above a channel are solid, so every group has a ceiling anchor.
    if (r >= 3 && r % 2 === 1) {
      const gap = Math.max(1, 3 - Math.floor(age / 7)) + (r === 7 ? 1 : 0)
      const start = roll(length - gap + 1)
      row = row.slice(0, start) + '0'.repeat(gap) + row.slice(start + gap)
    }
    plan.push(row)
  }
  return plan
}

export function start(level = 0, best = 0, startScore = 0): Game {
  const board = Array<number>(rows * cols).fill(0)
  const plan = level < levels.length ? levels[level].split(' ') : island(level)
  plan.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) board[r * cols + c] = +row[c]
  })
  const palette = colors(board)
  const current = level === 0 ? 1 : random(palette)
  const shots = level < levels.length ? 22 + Math.min(5, level) : 27 - Math.min(4, Math.floor((level - levels.length) / 6))
  return { level, board, shots, current, next: random(palette.filter(c => c !== current)),
    score: startScore, startScore, power: 0, combo: 0, best }
}
export function outcome(game: Game) {
  if (!game.board.some(Boolean)) return 'won'
  if (!game.shots || game.board.slice(depth).some(Boolean)) return 'lost'
  return 'playing'
}
export function advance(game: Game) {
  if (outcome(game) === 'won') {
    return start(game.level + 1, game.best, game.score)
  }
  return start(game.level, game.best, game.startScore)
}
export function restore(raw: string | null): Game {
  try {
    if (raw) {
      const g: Game = JSON.parse(raw)
      const { board, current, next, shots, level, power, combo, score, best, startScore } = g
      if ([current, next, shots, level, power, combo, score, best, startScore].every(v => Number.isSafeInteger(v) && v >= 0)
        && shots <= 27 && power <= capacity && combo <= 5 && best >= score && score >= startScore
        && Array.isArray(board) && board.length === rows * cols && board.every((n, i) => n === 0 || (valid(i) && Number.isInteger(n) && n >= 1 && n <= 5))
        && current >= 1 && current <= 5 && next >= 1 && next <= 5
        && (!board.some(Boolean) || board.includes(current) && board.includes(next))) return g
    }
  } catch { /* Discard invalid or partial local progress. */ }
  return start()
}

export type Path = { points: Point[]; slot: number; banks: number }
export const clamp = (angle: number) => Math.max(-maxAngle, Math.min(maxAngle, angle))

// Intersect a ray with the side rails, ceiling and the circles enlarged by the
// moving bubble's radius. The guide and the actual shot use this same path.
export function trace(board: number[], angle: number): Path {
  const radians = clamp(angle) * Math.PI / 180
  let dx = Math.sin(radians), origin = muzzle
  const dy = -Math.cos(radians)
  const points = [origin]
  for (let banks = 0; ; banks++) {
    const rail = dx > 0 ? width - radius : radius
    const wall = dx ? (rail - origin.x) / dx : Infinity
    const ceiling = (21 - origin.y) / dy
    let distance = Math.min(wall, ceiling), hit = -1
    for (const i of cells) {
      if (!board[i]) continue
      const x = locations[i].x - origin.x, y = locations[i].y - origin.y
      const along = x * dx + y * dy
      const across = x * dy - y * dx
      // A tiny clearance allows a straight shot past a tangent bubble.
      const inside = (2 * radius - 0.15) ** 2 - across ** 2
      if (along <= 0 || inside < 0) continue
      const t = along - Math.sqrt(inside)
      if (t >= 0 && t < distance) { hit = i; distance = t }
    }
    origin = { x: origin.x + distance * dx, y: origin.y + distance * dy }
    points.push(origin)
    if (hit < 0 && wall < ceiling) { dx = -dx; continue }
    const candidates = hit < 0 ? cells.slice(0, cols) : neighbors[hit]
    let slot = -1, nearest = Infinity
    for (const i of candidates) {
      if (board[i]) continue
      const d = Math.hypot(locations[i].x - origin.x, locations[i].y - origin.y)
      if (d < nearest) { slot = i; nearest = d }
    }
    if (slot >= 0) points.push(locations[slot])
    return { points, slot, banks }
  }
}

// Arrow controls visit distinct landing positions, including bank shots.
export function step(board: number[], angle: number, direction: number) {
  const last = trace(board, angle)
  for (let a = angle + direction; Math.abs(a) <= maxAngle; a += direction) {
    const path = trace(board, a)
    if (path.slot !== last.slot || path.banks !== last.banks) return a
  }
  return direction * maxAngle
}

function flood(board: number[], roots: number[], color?: number) {
  const connected = new Set(roots)
  for (const i of connected) {
    for (const n of neighbors[i]) if (board[n] && (!color || board[n] === color)) connected.add(n)
  }
  return connected
}

export function pop(board: number[], color: number, slot: number, burst: boolean) {
  const next = board.slice()
  next[slot] = color
  const group = burst ? [slot, ...neighbors[slot].filter(i => board[i])] : [...flood(next, [slot], color)]
  const popped = burst || group.length >= 3 ? group : []
  for (const i of popped) next[i] = 0
  const attached = flood(next, cells.filter(i => i < cols && next[i]))
  const fallen = cells.filter(i => next[i] && !attached.has(i))
  for (const i of fallen) next[i] = 0
  return { board: next, popped, fallen }
}

export function shoot(game: Game, angle: number, charged: boolean) {
  if (outcome(game) !== 'playing') return
  const path = trace(game.board, angle)
  if (path.slot < 0) return
  const burst = charged && game.power === capacity
  const { board, popped, fallen } = pop(game.board, game.current, path.slot, burst)
  const shots = game.shots - 1
  const palette = colors(board)
  const combo = popped.length ? Math.min(5, game.combo + 1) : 0
  const bank = path.banks * 25
  const bonus = palette.length ? 0 : 150 + 25 * shots
  const points = (10 * popped.length + 20 * fallen.length + bank) * combo + bonus
  const score = game.score + points
  const power = burst ? 0 : Math.min(capacity, game.power + popped.length + fallen.length)
  const current = !palette.length || palette.includes(game.next) ? game.next : random(palette)
  const next = palette.length > 1 ? random(palette.filter(n => n !== current)) : current
  const result = { ...game, board, current, next, shots, score, best: Math.max(game.best, score), combo, power }
  return { result, path, popped, fallen, points, burst }
}
