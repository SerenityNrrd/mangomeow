// How to write each letter and numeral: the strokes in order, each drawn in the direction a child's pencil moves.
// Simple print ("ball and stick") letters, as taught in the first years of school: down strokes first, then across,
// circles counterclockwise from about one o'clock. Used by the tracing lessons (src/lessons/Trace.tsx), the tracing
// worksheets, and the tracing check (trace.ts). Data and plain math only: no DOM, so the server tests can run it.
//
// Units: the top writing line is y = 0, the dashed middle line y = 50, the base line y = 100, and tails reach y = 145.
// A stroke is a little path: M x y (start), L x y (line), C x1 y1 x2 y2 x y (curve), and O cx cy rx ry from to
// (part of an oval, angles in degrees: 0 is right, 90 is down; counting down goes counterclockwise on the page).

export type Pt = [number, number]

const LOWER: Record<string, string[]> = {
  a: ['O 30 75 20 25 -30 -390', 'M 50 50 L 50 100'],
  b: ['M 12 0 L 12 100', 'O 32 75 20 25 180 540'],
  c: ['O 32 75 20 25 -40 -320'],
  d: ['O 30 75 20 25 -30 -390', 'M 50 0 L 50 100'],
  e: ['M 12 75 L 52 75 O 32 75 20 25 0 -320'],
  f: ['O 38 18 12 14 -30 -180 L 26 100', 'M 10 50 L 44 50'],
  g: ['O 30 75 20 25 -30 -390', 'M 50 50 L 50 128 O 36 128 14 16 0 160'],
  h: ['M 12 0 L 12 100', 'M 12 72 O 32 72 20 22 180 360 L 52 100'],
  i: ['M 30 50 L 30 100', 'M 30 27 L 30 31'],
  j: ['M 36 50 L 36 128 O 22 128 14 16 0 160', 'M 36 27 L 36 31'],
  k: ['M 12 0 L 12 100', 'M 48 50 L 12 78 L 50 100'],
  l: ['M 20 0 L 20 100'],
  m: ['M 10 50 L 10 100', 'M 10 70 O 22 70 12 20 180 360 L 34 100', 'M 34 70 O 46 70 12 20 180 360 L 58 100'],
  n: ['M 12 50 L 12 100', 'M 12 72 O 32 72 20 22 180 360 L 52 100'],
  o: ['O 32 75 20 25 -90 -450'],
  p: ['M 12 50 L 12 145', 'O 32 75 20 25 180 540'],
  q: ['O 30 75 20 25 -30 -390', 'M 50 50 L 50 145'],
  r: ['M 12 50 L 12 100', 'M 12 72 O 32 72 20 22 180 320'],
  s: ['O 32 62 18 12.5 -20 -270 O 32 87.5 19 12.5 -90 160'],
  t: ['M 28 12 L 28 100', 'M 12 50 L 46 50'],
  u: ['M 12 50 L 12 78 O 32 78 20 22 180 0 L 52 50', 'M 52 50 L 52 100'],
  v: ['M 10 50 L 30 100 L 50 50'],
  w: ['M 6 50 L 18 100 L 31 62 L 44 100 L 56 50'],
  x: ['M 10 50 L 50 100', 'M 50 50 L 10 100'],
  y: ['M 12 50 L 35 100', 'M 54 50 L 18 145'],
  z: ['M 10 50 L 50 50 L 10 100 L 50 100'],
}
LOWER['ñ'] = [...LOWER.n, 'M 12 38 C 22 28 32 46 50 34']

const UPPER: Record<string, string[]> = {
  A: ['M 35 0 L 8 100', 'M 35 0 L 62 100', 'M 18 64 L 52 64'],
  B: ['M 12 0 L 12 100', 'M 12 0 L 34 0 O 34 24 16 24 -90 90 L 12 48 L 38 48 O 38 74 18 26 -90 90 L 12 100'],
  C: ['O 40 50 30 50 -40 -320'],
  D: ['M 12 0 L 12 100', 'M 12 0 L 24 0 O 24 50 36 50 -90 90 L 12 100'],
  E: ['M 12 0 L 12 100', 'M 12 0 L 54 0', 'M 12 50 L 46 50', 'M 12 100 L 54 100'],
  F: ['M 12 0 L 12 100', 'M 12 0 L 54 0', 'M 12 50 L 46 50'],
  G: ['O 40 50 30 50 -40 -360 L 46 50'],
  H: ['M 12 0 L 12 100', 'M 58 0 L 58 100', 'M 12 50 L 58 50'],
  I: ['M 30 0 L 30 100', 'M 10 0 L 50 0', 'M 10 100 L 50 100'],
  J: ['M 48 0 L 48 72 O 29 72 19 28 0 180'],
  K: ['M 12 0 L 12 100', 'M 56 0 L 12 56 L 58 100'],
  L: ['M 12 0 L 12 100 L 52 100'],
  M: ['M 10 0 L 10 100', 'M 10 0 L 36 70 L 62 0 L 62 100'],
  N: ['M 12 0 L 12 100', 'M 12 0 L 56 100 L 56 0'],
  O: ['O 38 50 30 50 -90 -450'],
  P: ['M 12 0 L 12 100', 'M 12 0 L 34 0 O 34 25 18 25 -90 90 L 12 50'],
  Q: ['O 38 50 30 50 -90 -450', 'M 44 70 L 68 102'],
  R: ['M 12 0 L 12 100', 'M 12 0 L 34 0 O 34 25 18 25 -90 90 L 12 50 L 58 100'],
  S: ['O 36 25 22 25 -25 -270 O 36 75 24 25 -90 155'],
  T: ['M 34 0 L 34 100', 'M 8 0 L 60 0'],
  U: ['M 12 0 L 12 70 O 36 70 24 30 180 0 L 60 0'],
  V: ['M 8 0 L 34 100 L 60 0'],
  W: ['M 6 0 L 22 100 L 38 30 L 54 100 L 70 0'],
  X: ['M 10 0 L 60 100', 'M 60 0 L 10 100'],
  Y: ['M 10 0 L 35 50', 'M 60 0 L 35 50 L 35 100'],
  Z: ['M 10 0 L 60 0 L 10 100 L 60 100'],
}
UPPER['Ñ'] = [...UPPER.N, 'M 14 -12 C 24 -24 38 -4 54 -18']

const DIGITS: Record<string, string[]> = {
  0: ['O 30 50 24 50 -90 -450'],
  1: ['M 30 0 L 30 100'],
  2: ['O 30 28 22 26 -165 30 L 8 100 L 54 100'],
  3: ['O 28 25 22 25 -150 90 O 28 75 24 25 -90 150'],
  4: ['M 12 0 L 12 60 L 58 60', 'M 46 0 L 46 100'],
  5: ['M 15 0 L 17 45 O 30 70 22 30 -125 150', 'M 15 0 L 52 0'],
  6: ['M 48 4 C 26 8 8 36 8 70 O 30 70 22 30 180 -180'],
  7: ['M 8 0 L 56 0 L 22 100'],
  8: ['O 32 25 20 25 -30 -270 O 32 75 22 25 -90 270 O 32 25 20 25 90 -30'],
  9: ['O 30 28 22 28 -10 -360 L 52 100'],
}

const SPECS: Record<string, string[]> = { ...LOWER, ...UPPER, ...DIGITS }

/** Every single letter and numeral with strokes. Longer glyphs (ng, Ng, 10) are built from these. */
export const GLYPHS = Object.keys(SPECS)

/** The capital form of a letter as written in Filipino and English: ng → Ng, ñ → Ñ. */
export const capital = (g: string) => (g.length > 1 && /^[a-z]/.test(g) ? g[0].toUpperCase() + g.slice(1) : g.toUpperCase())

const STEP = 2
const rad = (d: number) => (d * Math.PI) / 180

/** Turns one stroke's path into points about 2 units apart. */
function sample(spec: string): Pt[] {
  const t = spec.trim().split(/[\s,]+/)
  const out: Pt[] = []
  const to = (p: Pt) => {
    const last = out[out.length - 1]
    if (!last) { out.push(p); return }
    const d = Math.hypot(p[0] - last[0], p[1] - last[1])
    const n = Math.max(1, Math.ceil(d / STEP))
    for (let k = 1; k <= n; k++) out.push([last[0] + ((p[0] - last[0]) * k) / n, last[1] + ((p[1] - last[1]) * k) / n])
  }
  for (let i = 0; i < t.length;) {
    const c = t[i++]
    const num = () => Number(t[i++])
    if (c === 'M' || c === 'L') to([num(), num()])
    else if (c === 'C') {
      const p0 = out[out.length - 1] ?? [0, 0]
      const [x1, y1, x2, y2, x, y] = [num(), num(), num(), num(), num(), num()]
      for (let k = 1; k <= 40; k++) {
        const s = k / 40, u = 1 - s
        to([u * u * u * p0[0] + 3 * u * u * s * x1 + 3 * u * s * s * x2 + s * s * s * x, u * u * u * p0[1] + 3 * u * u * s * y1 + 3 * u * s * s * y2 + s * s * s * y])
      }
    } else if (c === 'O') {
      const [cx, cy, rx, ry, a0, a1] = [num(), num(), num(), num(), num(), num()]
      const n = Math.max(8, Math.ceil((Math.abs(a1 - a0) / 360) * 2 * Math.PI * Math.max(rx, ry) / STEP))
      for (let k = 0; k <= n; k++) { const a = rad(a0 + ((a1 - a0) * k) / n); to([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]) }
    } else throw new Error(`Unknown stroke command ${c} in "${spec}"`)
  }
  return out
}

export interface Glyph {
  text: string
  /** The strokes in writing order, as points along the direction of writing. */
  strokes: Pt[][]
  minX: number
  maxX: number
  /** Lowest point, below the base line for tails (g, j, p, q, y). */
  maxY: number
  /** Highest point, above the top line for Ñ. */
  minY: number
}

const cache = new Map<string, Glyph | null>()

/** The strokes for a letter, numeral, or a run of them written side by side (ng, Ng, 10). Null if one is unknown. */
export function glyph(text: string): Glyph | null {
  if (cache.has(text)) return cache.get(text)!
  let strokes: Pt[][] = []
  for (const ch of text) {
    const spec = SPECS[ch]
    if (!spec) { cache.set(text, null); return null }
    const own = spec.map(sample)
    const xs = own.flat().map(p => p[0])
    const shift = strokes.length ? Math.max(...strokes.flat().map(p => p[0])) + 14 - Math.min(...xs) : 0
    strokes = strokes.concat(own.map(s => s.map(([x, y]): Pt => [x + shift, y])))
  }
  const all = strokes.flat()
  const g: Glyph = {
    text, strokes,
    minX: Math.min(...all.map(p => p[0])), maxX: Math.max(...all.map(p => p[0])),
    minY: Math.min(...all.map(p => p[1])), maxY: Math.max(...all.map(p => p[1])),
  }
  cache.set(text, g)
  return g
}

/** Moves a glyph so its left edge sits at x. */
export const placed = (g: Glyph, x: number): Pt[][] => g.strokes.map(s => s.map(([px, py]): Pt => [px - g.minX + x, py]))

/** An SVG path for one stroke. */
export const pathD = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

export const strokeLength = (pts: Pt[]) => pts.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0)

/** The point a share of the way along a stroke, and the direction of writing there (radians). */
export function along(pts: Pt[], share: number): { at: Pt; angle: number } {
  const total = strokeLength(pts)
  let run = 0
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    if (run + d >= total * share && d > 0) {
      const k = (total * share - run) / d
      return { at: [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k], angle: Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) }
    }
    run += d
  }
  const a = pts[0], b = pts[pts.length - 1]
  return { at: b, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) }
}

export interface Mark {
  /** The stroke's number, from 1. */
  n: number
  /** Where the stroke starts. */
  start: Pt
  /** Where its number goes: next to the start, clear of every stroke and of the other numbers. */
  label: Pt
  /** A small arrow on the stroke showing which way to go, or null for a dot. */
  arrow: { at: Pt; angle: number } | null
}

/**
 * The stroke numbers and direction arrows for strokes already placed on the page.
 * Each number sits just behind its stroke's start, or turned to the side if that spot touches a stroke or another number.
 */
export function marks(strokes: Pt[][], gap = 15): Mark[] {
  const all = strokes.flat()
  const taken: Pt[] = []
  const clear = (p: Pt, room: number) => all.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) >= room)
  const arrows = strokes.map(s => { const len = strokeLength(s); return len > 24 ? along(s, len > 80 ? 0.4 : 0.55) : null })
  return strokes.map((s, i) => {
    const start = s[0]
    const dir = along(s, Math.min(1, 8 / Math.max(strokeLength(s), 1))).angle
    const arrow = arrows[i]
    const behind = dir + Math.PI
    let label: Pt | null = null
    for (const r of [gap, gap * 1.4, gap * 1.9]) {
      for (const turn of [0, 35, -35, 70, -70, 105, -105, 140, -140, 180]) {
        const a = behind + rad(turn)
        const p: Pt = [start[0] + r * Math.cos(a), start[1] + r * Math.sin(a)]
        const apart = taken.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) >= gap * 1.3)
        const offArrows = arrows.every(w => !w || Math.hypot(p[0] - w.at[0], p[1] - w.at[1]) >= gap * 0.8)
        if (apart && offArrows && clear(p, gap * 0.62)) { label = p; break }
      }
      if (label) break
    }
    label ??= [start[0] + gap * Math.cos(behind), start[1] + gap * Math.sin(behind)]
    taken.push(label)
    return { n: i + 1, start, label, arrow }
  })
}
