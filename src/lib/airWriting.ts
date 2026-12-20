import { along, type Glyph } from './strokes.js'

const ease = (v: number) => v * v * (3 - 2 * v)

// Leave time to hear the instruction and to see the finished letter. Allocate
// the middle by distance, with a small minimum for dots and a pause for lifts.
export function airWriting(g: Glyph, lengths: number[], fraction: number) {
  const duration = lengths.map(len => Math.max(24, len))
  const lift = 22
  const total = duration.reduce((sum, len) => sum + len + lift, -lift)
  let left = Math.min(1, Math.max(0, (fraction - .28) / .61)) * total
  const last = duration.length - 1
  let i = 0
  while (i < last && left >= duration[i] + lift) {
    left -= duration[i] + lift
    i++
  }
  const portion = Math.min(1, left / duration[i])
  const drawn = .6 * portion + .4 * ease(portion)
  const [x, y] = along(g.strokes[i], drawn).at
  const [nextX, nextY] = g.strokes[i + 1]?.[0] ?? [x, y]
  const move = ease(Math.max(0, (left - duration[i]) / lift))
  return { i, drawn, x: x + (nextX - x) * move, y: y + (nextY - y) * move }
}
