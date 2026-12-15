// Checks a child's tracing against the guide, roughly and kindly. Data and plain math only (the server tests run it).
//
// Two questions, both in glyph units (the writing lines are 100 apart from top to base, see strokes.ts):
// 1. Shape: did the ink stay near the guide, and did it cover all of it? Order does not matter here.
// 2. Order and direction: walk the guide in writing order and the ink in drawing order together (dynamic time warping).
//    Ink drawn backwards, or strokes done in another order, cannot line up and costs far more.
// A child may lift the finger anywhere, or join strokes without lifting: only the path matters, not the number of lifts.
import type { Pt } from './strokes.js'

/** ok: well done. order: the right shape, but started at the wrong end or in another order. shape: off the guide. short: not finished. */
export type Verdict = 'ok' | 'order' | 'shape' | 'short' | 'empty'

export interface TraceResult { verdict: Verdict; near: number; cover: number; path: number }

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const lengthOf = (s: Pt[]) => s.reduce((n, p, i) => (i ? n + dist(p, s[i - 1]) : 0), 0)

/** Points every `step` units along a stroke (a tap stays a single point). */
function even(s: Pt[], step: number): Pt[] {
  if (s.length < 2) return s.slice()
  const out: Pt[] = [s[0]]
  let carry = 0
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1], b = s[i], d = dist(a, b)
    let at = step - carry
    while (at <= d) { out.push([a[0] + ((b[0] - a[0]) * at) / d, a[1] + ((b[1] - a[1]) * at) / d]); at += step }
    carry = (carry + d) % step
  }
  const last = s[s.length - 1]
  if (dist(out[out.length - 1], last) > 0.01) out.push(last)
  return out
}

/** About n points over all strokes in order, shared out by length (every stroke, even a dot, gets at least two). */
function spread(strokes: Pt[][], n: number): Pt[] {
  const total = strokes.reduce((t, s) => t + lengthOf(s), 0) || 1
  return strokes.flatMap(s => {
    const k = Math.max(2, Math.round((lengthOf(s) / total) * n))
    const len = lengthOf(s)
    if (len < 0.5) return Array.from({ length: k }, () => s[0])
    const pts = even(s, len / (k - 1))
    return pts.slice(0, k)
  })
}

/** Mean distance along the best in-order pairing of two point runs. */
function warp(a: Pt[], b: Pt[]): number {
  const n = a.length, m = b.length
  const cost = new Float64Array((n + 1) * (m + 1)).fill(Infinity)
  const steps = new Uint16Array((n + 1) * (m + 1))
  const at = (i: number, j: number) => i * (m + 1) + j
  cost[0] = 0
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const d = dist(a[i - 1], b[j - 1])
      const options = [at(i - 1, j - 1), at(i - 1, j), at(i, j - 1)]
      let best = options[0]
      for (const o of options) if (cost[o] < cost[best]) best = o
      cost[at(i, j)] = cost[best] + d
      steps[at(i, j)] = steps[best] + 1
    }
  }
  return cost[at(n, m)] / steps[at(n, m)]
}

/** Tolerances, in glyph units. Small fingers on a phone wobble: these are generous on purpose. */
export const TOLERANCE = { near: 12, cover: 12, far: 16, missed: 0.08, stray: 0.1, path: 15 }

/**
 * How a tracing went. `guide` is the glyph's strokes (strokes.ts), `ink` what the child drew, both in glyph units.
 * `ease` above 1 widens every tolerance (the tracing board eases up after a few tries).
 */
export function checkTrace(guide: Pt[][], ink: Pt[][], ease = 1): TraceResult {
  const drawn = ink.filter(s => s.length > 0)
  if (!drawn.length) return { verdict: 'empty', near: Infinity, cover: Infinity, path: Infinity }
  const g = guide.flatMap(s => even(s, 3))
  const u = drawn.flatMap(s => even(s, 3))
  // Near: how far the ink strays from the guide. Cover: how far each bit of the guide is from the ink.
  // Missed: the share of the guide nowhere near the ink (a bar left out). Stray: the share of ink nowhere near the guide.
  const inkGaps = u.map(p => Math.min(...g.map(q => dist(p, q))))
  const gaps = g.map(p => Math.min(...u.map(q => dist(p, q))))
  const near = inkGaps.reduce((t, d) => t + d, 0) / u.length
  const cover = gaps.reduce((t, d) => t + d, 0) / gaps.length
  const T = TOLERANCE
  const missed = gaps.filter(d => d > T.far * ease).length / gaps.length
  const stray = inkGaps.filter(d => d > T.far * ease).length / inkGaps.length
  const path = warp(spread(guide, 56), spread(drawn, 56))
  const shape = near <= T.near * ease && cover <= T.cover * ease && missed <= T.missed && stray <= T.stray
  let verdict: Verdict
  if (!shape) {
    const inkLen = drawn.reduce((t, s) => t + lengthOf(s), 0), guideLen = guide.reduce((t, s) => t + lengthOf(s), 0)
    verdict = near <= T.near * ease && inkLen < guideLen * 0.75 ? 'short' : 'shape'
  } else verdict = path <= T.path * ease ? 'ok' : 'order'
  return { verdict, near, cover, path }
}
