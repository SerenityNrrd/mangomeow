// Grade 9 generators: quadratic equations, quadratic functions, variation, radicals, and trigonometric
// ratios in right triangles. Some items are written like college entrance test items: short, no calculator.
import { bk, frac, n, nz, p, pick, poly, rand, sg, shuffle, terms, type Gen, type Prob } from './kit'
import type { Fig } from './fig'

const abs = Math.abs
const ET = 'Entrance-test style'
const SQFREE = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]

/** "x = −2 or x = 3", smaller root first; one root if they are equal. */
export const roots = (a: number, b: number) => (a === b ? `x = ${n(a)}` : `x = ${n(Math.min(a, b))} or x = ${n(Math.max(a, b))}`)
/** c√r written simply: 3√2, √5, 4. */
export const rad = (c: number, r: number) => (r === 1 ? n(c) : c === 1 ? `√${r}` : c === -1 ? `−√${r}` : `${n(c)}√${r}`)
/** √v in simplest form, as [outside, inside]. */
export function simp(v: number): [number, number] {
  let c = 1, r = v
  for (let f = 2; f * f <= r; f++) while (r % (f * f) === 0) { r /= f * f; c *= f }
  return [c, r]
}
/** A coefficient written in front of brackets: 1 and −1 drop the 1. */
const co = (a: number) => (a === 1 ? '' : a === -1 ? '−' : n(a))
const pt = (x: number, y: number) => `(${n(x)}, ${n(y)})`

// ---------- Quadratic equations ----------

export const quadeq: Record<string, Gen> = {
  factor() {
    const r = nz(-9, 9), s = Math.random() < 0.2 ? 0 : nz(-9, 9)
    if (r === s || r === -s) return quadeq.factor([])
    const ex = `${poly([1, -(r + s), r * s])} = 0`
    const f = (v: number) => (v === 0 ? 'x' : `(${terms([[1, 'x'], [-v, '']])})`)
    return {
      key: ex, q: 'Solve by factoring.', show: ex, answer: roots(r, s), wrong: [roots(-r, -s), roots(r, -s), roots(-r, s), `x = ${n(r)}`, roots(1, r * s)],
      steps: [`${s === 0 ? `x(x ${sg(-r)})` : `${f(r)}${f(s)}`} = 0 | ${s === 0 ? 'Take out the common factor x.' : `Two numbers that multiply to ${n(r * s)} and add to ${n(-(r + s))}: ${n(-r)} and ${n(-s)}.`}`, `${s === 0 ? 'x = 0' : `x ${sg(-s)} = 0`} or x ${sg(-r)} = 0 | If a product is 0, one of the factors is 0.`, roots(r, s)],
      hint: 'Factor, then set each factor equal to 0. The root has the opposite sign of the number in the bracket.',
    }
  },
  sqrt() {
    const h = Math.random() < 0.4 ? 0 : nz(-6, 6), k = rand(2, 9), a = h === 0 ? pick([1, 2, 3]) : 1
    const ex = h === 0 ? `${a === 1 ? '' : a}x² = ${a * k * k}` : `(${terms([[1, 'x'], [-h, '']])})² = ${k * k}`
    return {
      key: ex, q: 'Solve by taking square roots.', show: ex, answer: roots(h - k, h + k), wrong: [`x = ${n(h + k)}`, roots(-h - k, -h + k), `x = ${n(h - k)}`, roots(h - k * k, h + k * k), roots(h - k * k / 2, h + k * k / 2)].filter(w => !w.includes('.')),
      steps: [...(a > 1 ? [`x² = ${k * k} | Divide both sides by ${a}.`] : []), `${h === 0 ? 'x' : `x ${sg(-h)}`} = ±${k} | A positive number has two square roots.`, ...(h ? [`x = ${n(h)} ± ${k} | ${h > 0 ? 'Add' : 'Subtract'} ${abs(h)}.`] : []), roots(h - k, h + k)],
      hint: 'Do not forget the negative square root: ±.',
    }
  },
  formula() {
    if (Math.random() < 0.5) {
      const m = nz(-5, 5), t = pick(SQFREE.slice(0, 7))
      const ex = `${poly([1, -2 * m, m * m - t])} = 0`
      const D = 4 * m * m - 4 * (m * m - t)
      return {
        key: ex, q: 'Solve with the quadratic formula.', show: ex, answer: `x = ${n(m)} ± √${t}`, wrong: [`x = ${n(-m)} ± √${t}`, `x = ${n(2 * m)} ± 2√${t}`, `x = ${n(m)} ± √${D}`, `x = ${n(m)} ± ${t}`],
        steps: [`a = 1, b = ${n(-2 * m)}, c = ${n(m * m - t)}`, `D = b² − 4ac = ${n(4 * m * m)} − 4(1)${bk(m * m - t)} = ${D}`, `x = (${n(2 * m)} ± √${D}) / 2 | x = (−b ± √D) / 2a`, `√${D} = 2√${t} | ${D} = 4 × ${t}`, `x = ${n(m)} ± √${t} | Divide both parts by 2.`],
        hint: 'x = (−b ± √(b² − 4ac)) / 2a. Watch the sign of −b, and simplify the square root.',
      }
    }
    for (;;) {
      const b = pick([-5, -3, -1, 1, 3, 5, 7, -7]), c = nz(-6, 6), D = b * b - 4 * c
      if (D <= 0 || simp(D)[0] !== 1 || simp(D)[1] === 1) continue
      const ex = `${poly([1, b, c])} = 0`
      return {
        key: ex, q: 'Solve with the quadratic formula.', show: ex, answer: `x = (${n(-b)} ± √${D})/2`, wrong: [`x = (${n(b)} ± √${D})/2`, `x = ${n(-b)} ± √${D}`, ...(b * b + 4 * c > 0 ? [`x = (${n(-b)} ± √${b * b + 4 * c})/2`] : []), `x = (${n(-b)} ± ${D})/2`, `x = (${n(-b)} ± √${D})/4`],
        steps: [`a = 1, b = ${n(b)}, c = ${n(c)}`, `D = ${p(b)}² − 4(1)${bk(c)} = ${b * b} ${sg(-4 * c)} = ${D}`, `x = (${n(-b)} ± √${D}) / 2 | x = (−b ± √D) / 2a, and 2a = 2.`, `${D} has no square factor, so this is the simplest form.`],
        hint: 'x = (−b ± √(b² − 4ac)) / 2a. −b changes the sign of b.',
      }
    }
  },
  disc() {
    const a = nz(-3, 4), b = nz(-8, 8), c = nz(-9, 9)
    const D = b * b - 4 * a * c
    const ex = `${poly([a, b, c])} = 0`
    return { key: 'd' + ex, q: 'What is the value of the discriminant?', show: ex, answer: D, typed: true, wrong: [b * b + 4 * a * c, -b * b - 4 * a * c, b - 4 * a * c, 4 * a * c - b * b], steps: [`a = ${n(a)}, b = ${n(b)}, c = ${n(c)}`, `D = b² − 4ac`, `= ${p(b)}² − 4${bk(a)}${bk(c)}`, `= ${b * b} ${sg(-4 * a * c)}`, `= ${n(D)}`], hint: 'D = b² − 4ac. A negative b squared is positive; watch the sign of 4ac.' }
  },
  nature() {
    const kind = pick(['equal', 'rational', 'irrational', 'none'])
    let cs: number[]
    if (kind === 'equal') { const pp = rand(1, 3), q = nz(-5, 5); cs = [pp * pp, 2 * pp * q, q * q] }
    else if (kind === 'rational') { const r = nz(-6, 6), s = nz(-6, 6); if (r === s) return quadeq.nature([]); cs = [1, -(r + s), r * s] }
    else if (kind === 'irrational') { const b = nz(-6, 6), c = nz(-6, 6), D = b * b - 4 * c; if (D <= 0 || simp(D)[1] === 1) return quadeq.nature([]); cs = [1, b, c] }
    else { const b = rand(-4, 4), c = rand(Math.floor(b * b / 4) + 1, 12); cs = [1, b, c] }
    const D = cs[1] * cs[1] - 4 * cs[0] * cs[2]
    const ans = ({ equal: 'one real root (two equal roots)', rational: 'two unequal rational roots', irrational: 'two unequal irrational roots', none: 'no real roots' } as Record<string, string>)[kind]
    return {
      key: 'n' + poly(cs), q: 'Describe the roots of the equation.', show: `${poly(cs)} = 0`, answer: ans, wrong: ['one real root (two equal roots)', 'two unequal rational roots', 'two unequal irrational roots', 'no real roots'].filter(w => w !== ans),
      steps: [`D = ${p(cs[1])}² − 4${bk(cs[0])}${bk(cs[2])} = ${n(D)}`, D === 0 ? 'D = 0: one repeated real root.' : D < 0 ? 'D < 0: no real roots.' : simp(D)[1] === 1 ? `D > 0 and ${D} is a perfect square: two rational roots.` : `D > 0 but ${D} is not a perfect square: two irrational roots.`],
      hint: 'Work out D = b² − 4ac. Negative: no real roots. Zero: one. Positive perfect square: rational. Positive non-square: irrational.',
    }
  },
  sumprod() {
    const a = pick([1, 2, 3, 4, 5]), k = nz(-7, 7), j = nz(-8, 8)
    const askSum = Math.random() < 0.5
    const ex = `${poly([a, a * k, a * j])} = 0`
    const ans = askSum ? -k : j
    return { key: 'sp' + ex + askSum, tag: ET, q: `What is the ${askSum ? 'sum' : 'product'} of the roots? You do not need to find the roots.`, show: ex, answer: ans, typed: true, wrong: askSum ? [k, j, -j] : [-j, -k, a * j], steps: [`Sum of roots = −b/a, product = c/a | For ax² + bx + c = 0.`, askSum ? `Sum = −(${n(a * k)})/${a} = ${n(-k)}` : `Product = ${n(a * j)}/${a} = ${n(j)}`], hint: 'For ax² + bx + c = 0: sum of roots = −b/a, product = c/a.' }
  },
  findk() {
    const r = nz(-6, 6), s = nz(-6, 6)
    return {
      key: `k${r}${s}`, tag: ET, q: `One root of x² + kx ${sg(r * s)} = 0 is ${n(r)}. What is k?`, answer: -(r + s), typed: true, wrong: [r + s, -s, s],
      steps: [`${p(r)}² + k${bk(r)} ${sg(r * s)} = 0 | A root makes the equation true.`, `${r * r} ${sg(r * s)} ${r < 0 ? '−' : '+'} ${abs(r) === 1 ? '' : abs(r)}k = 0`, ...(abs(r) === 1 ? [] : [`${n(r)}k = ${n(-(r * r + r * s))}`]), `k = ${n(-(r + s))}`],
      hint: 'Put the root in for x and solve for k.',
    }
  },
  word(names) {
    return pick(QE_WORDS)(names)
  },
}
const QE_WORDS: ((names: string[]) => Prob)[] = [
  () => { const w = rand(3, 15), d = rand(2, 8), A = w * (w + d); return { key: `rect${w}${d}`, q: `A rectangular garden is ${d} m longer than it is wide. Its area is ${A} m². How wide is it, in metres?`, answer: w, typed: true, wrong: [w + d, -(w + d), Math.round(Math.sqrt(A))].filter(v => v !== w), steps: [`Let x = the width. Length = x + ${d}.`, `x(x + ${d}) = ${A}`, `x² + ${d}x − ${A} = 0`, `(x − ${w})(x + ${w + d}) = 0`, `x = ${w} or x = ${n(-(w + d))} | A width cannot be negative.`, `Width = ${w} m`], hint: 'Area = width × length. Make it a quadratic equal to 0 and factor. Throw away the negative answer.' } },
  () => { const x = rand(4, 20), P = x * (x + 1); return { key: `cons${P}`, q: `The product of two consecutive positive integers is ${P}. What is the smaller integer?`, answer: x, typed: true, wrong: [x + 1, Math.round(Math.sqrt(P)) === x ? x - 1 : Math.round(Math.sqrt(P)), P / 2].filter(Number.isInteger), steps: ['Let the integers be x and x + 1.', `x(x + 1) = ${P}`, `x² + x − ${P} = 0`, `(x − ${x})(x + ${x + 1}) = 0`, `x = ${x} | It must be positive.`], hint: 'Write x(x + 1) = product, then factor.' } },
  () => { const s = rand(4, 15), k = rand(1, 5), A = (s + k) ** 2; return { key: `sq${s}${k}`, q: `Each side of a square lot is made ${k} m longer. The new lot has an area of ${A} m². What was the side of the original lot, in metres?`, answer: s, typed: true, wrong: [s + k, s + 2 * k, A / 4].filter(Number.isInteger), steps: ['Let x = the original side.', `(x + ${k})² = ${A}`, `x + ${k} = ${s + k} | Take the positive square root: a length is positive.`, `x = ${s}`], hint: 'The new side is x + k. Its square is the area.' } },
  () => { const x = rand(3, 15), N = x * x + x; return { key: `ns${N}`, q: `A positive number plus its square is ${N}. What is the number?`, answer: x, typed: true, wrong: [x + 1, -(x + 1), N / 2].filter(Number.isInteger), steps: [`x + x² = ${N}`, `x² + x − ${N} = 0`, `(x − ${x})(x + ${x + 1}) = 0`, `x = ${x} | The number is positive.`], hint: 'Write x² + x = N, move N across, and factor.' } },
  () => { const v = pick([10, 15, 20, 25, 30, 35, 40]), t = v / 5; return { key: `ball${v}`, q: `A ball is thrown straight up. Its height after t seconds is h = ${v}t − 5t² metres. After how many seconds does it land?`, answer: t, typed: true, wrong: [t / 2, v, v / 10].filter(w => w !== t), steps: ['It lands when h = 0.', `${v}t − 5t² = 0`, `5t(${v / 5} − t) = 0`, `t = 0 (the throw) or t = ${t}`, `It lands after ${t} s.`], hint: 'Landing means height 0. Factor out t.' } },
]

// ---------- Quadratic functions ----------

const vform = (a: number, h: number, k: number) => {
  const A = a === 1 ? '' : a === -1 ? '−' : n(a)
  const X = h === 0 ? 'x²' : `(${terms([[1, 'x'], [-h, '']])})²`
  return `y = ${A}${X}${k ? ' ' + sg(k) : ''}`
}

export const quadfn: Record<string, Gen> = {
  vertex() {
    const a = pick([1, -1, 2, -2, 3, -3]), h = nz(-6, 6), k = nz(-9, 9)
    const ex = vform(a, h, k)
    return { key: ex, q: 'What is the vertex of the parabola?', show: ex, answer: pt(h, k), wrong: [pt(-h, k), pt(h, -k), pt(k, h), pt(-h, -k)], steps: ['y = a(x − h)² + k has vertex (h, k). | Vertex form.', `Here x ${sg(-h)} = x − ${p(h)}, so h = ${n(h)}. | The sign inside the bracket is the opposite of h.`, `k = ${n(k)}`, `Vertex: ${pt(h, k)}`], hint: 'In y = a(x − h)² + k, the vertex is (h, k). (x + 3) means h = −3.' }
  },
  vstd() {
    const a = pick([1, 1, -1, 2, -2]), h = nz(-5, 5), k = nz(-9, 9)
    const cs = [a, -2 * a * h, a * h * h + k]
    const ex = `y = ${poly(cs)}`
    return {
      key: ex, q: 'What is the vertex of the parabola?', show: ex, answer: pt(h, k), wrong: [pt(-h, k), pt(h, cs[2]), pt(-h, a * h * h - 2 * a * h * -h + cs[2]), pt(h, -k)],
      steps: [`h = −b / 2a = −(${n(cs[1])}) / ${p(2 * a)} = ${n(h)}`, `k = ${n(a)}${bk(h)}² ${sg(cs[1])}${bk(h)} ${sg(cs[2])} | Put x = ${n(h)} into the function.`, `k = ${n(k)}`, `Vertex: ${pt(h, k)}`],
      hint: 'The x of the vertex is −b/2a. Then put it into the function to get y.',
    }
  },
  axis() {
    const a = pick([1, -1, 2, -2, 3]), h = nz(-6, 6), k = nz(-9, 9)
    const cs = [a, -2 * a * h, a * h * h + k]
    return { key: 'ax' + poly(cs), q: 'The axis of symmetry is the line x = ?', show: `y = ${poly(cs)}`, answer: h, typed: true, wrong: [-h, k, cs[1] / 2].filter(Number.isInteger), steps: [`x = −b / 2a | The axis passes through the vertex.`, `= −(${n(cs[1])}) / ${p(2 * a)}`, `= ${n(h)}`], hint: 'Axis of symmetry: x = −b / 2a.' }
  },
  opens() {
    const a = pick([1, -1, 2, -2, 3, -3]), h = nz(-5, 5), k = nz(-9, 9)
    const ex = vform(a, h, k)
    const up = a > 0
    const ans = `opens ${up ? 'up' : 'down'}; ${up ? 'minimum' : 'maximum'} value ${n(k)}`
    return {
      key: 'op' + ex, q: 'Which is true about the graph?', show: ex, answer: ans, wrong: [`opens ${up ? 'down' : 'up'}; ${up ? 'maximum' : 'minimum'} value ${n(k)}`, `opens ${up ? 'up' : 'down'}; ${up ? 'minimum' : 'maximum'} value ${n(h)}`, `opens ${up ? 'up' : 'down'}; ${up ? 'maximum' : 'minimum'} value ${n(k)}`, `opens ${up ? 'down' : 'up'}; ${up ? 'maximum' : 'minimum'} value ${n(h)}`],
      steps: [`a = ${n(a)} is ${up ? 'positive: the parabola opens up' : 'negative: the parabola opens down'}.`, `So the vertex ${pt(h, k)} is the ${up ? 'lowest' : 'highest'} point.`, `${up ? 'Minimum' : 'Maximum'} value: y = ${n(k)} | The value is the y of the vertex.`],
      hint: 'a > 0 opens up (a minimum); a < 0 opens down (a maximum). The value is the y of the vertex.',
    }
  },
  graph() {
    const a = pick([1, -1]), h = rand(-3, 3), k = rand(-3, 3)
    const ans = vform(a, h, k)
    return {
      key: 'g' + ans, q: 'Which equation matches the graph?', fig: { t: 'plane', lo: -6, hi: 6, para: { a, h, k }, pts: [{ x: h, y: k }] }, figAll: true, answer: ans,
      wrong: [vform(a, -h, k), vform(a, h, -k), vform(-a, h, k), vform(a, k, h), vform(a, h + 1, k), vform(a, h, k + 1), vform(-a, -h, -k)],
      steps: [`The vertex is ${pt(h, k)}. | The marked turning point.`, `It opens ${a > 0 ? 'up' : 'down'}, so a is ${a > 0 ? 'positive' : 'negative'}.`, `One step from the vertex, y changes by 1, so a = ${n(a)}.`, ans],
      hint: 'Read the vertex (h, k). Then y = a(x − h)² + k. Up means a > 0.',
    }
  },
  zeros() {
    const r = nz(-6, 6), s = nz(-6, 6)
    if (r === s || r === -s) return quadfn.zeros([])
    const ex = `y = ${poly([1, -(r + s), r * s])}`
    return { key: 'z' + ex, q: 'Where does the graph cross the x-axis?', show: ex, answer: roots(r, s), wrong: [roots(-r, -s), roots(r, -s), roots(-r, s)], steps: ['The graph crosses the x-axis where y = 0.', `${poly([1, -(r + s), r * s])} = 0`, `(${terms([[1, 'x'], [-r, '']])})(${terms([[1, 'x'], [-s, '']])}) = 0`, roots(r, s)], hint: 'Set y = 0 and solve.' }
  },
  eval() {
    const a = nz(-3, 3), b = nz(-6, 6), c = nz(-9, 9), k = nz(-4, 4)
    const f = `f(x) = ${poly([a, b, c])}`
    const v = a * k * k + b * k + c
    return { key: f + k, q: `Find f(${n(k)}).`, show: f, answer: v, typed: true, wrong: [-a * k * k + b * k + c, a * k * k - b * k + c, a * 2 * k + b * k + c], steps: [`f(${n(k)}) = ${co(a)}${bk(k)}² ${sg(b)}${bk(k)} ${sg(c)}`, `= ${co(a)}(${k * k}) ${sg(b * k)} ${sg(c)} | (${n(k)})² = ${k * k}.`, `= ${n(v)}`], hint: `Put ${n(k)} in brackets for x. Square it first.` }
  },
  word() {
    return pick(QF_WORDS)()
  },
}
const QF_WORDS: (() => Prob)[] = [
  () => { const v = pick([10, 20, 30, 40]), t = v / 10, H = (v * v) / 20; return { key: `top${v}`, q: `A ball's height in metres after t seconds is h = ${v}t − 5t². What is its greatest height, in metres?`, answer: H, typed: true, wrong: [t, v, H * 2], steps: [`t = −b / 2a = −${v} / (2 × −5) = ${t} | The top is at the vertex.`, `h = ${v}(${t}) − 5(${t})²`, `= ${v * t} − ${5 * t * t} = ${H}`], hint: 'The greatest height is at the vertex: t = −b / 2a, then work out h.' } },
  () => { const P = 4 * rand(5, 30), s = P / 4; return { key: `fence${P}`, q: `A farmer has ${P} m of fencing for a rectangular pen. What is the largest area she can enclose, in m²?`, answer: s * s, typed: true, wrong: [(P / 2) ** 2, s * s / 2, P * s].filter(Number.isInteger), steps: [`Let one side be x. The other is ${P / 2} − x.`, `A = x(${P / 2} − x) = −x² + ${P / 2}x`, `Vertex: x = −${P / 2} / (2 × −1) = ${s}`, `A = ${s} × ${s} = ${s * s} | The best rectangle is a square.`], hint: 'Write the area as a quadratic in one side, then find the vertex.' } },
  () => { const S = 2 * rand(5, 30); return { key: `prod${S}`, tag: ET, q: `Two numbers add up to ${S}. What is the greatest possible value of their product?`, answer: (S / 2) ** 2, typed: true, wrong: [S, S * S / 2, (S / 2) ** 2 - 1], steps: [`Let the numbers be x and ${S} − x.`, `P = x(${S} − x) = −x² + ${S}x`, `Vertex: x = ${S / 2}`, `P = ${S / 2} × ${S / 2} = ${(S / 2) ** 2}`], hint: 'The product is a quadratic that opens down. Its vertex gives the greatest value.' } },
  () => { const N = 2 * rand(20, 60); return { key: `rev${N}`, q: `A stall sells x kakanin at (${N} − x) pesos each, so its revenue is R = x(${N} − x). What is the greatest revenue, in pesos?`, answer: (N / 2) ** 2, typed: true, wrong: [N, (N / 2) ** 2 / 2, N * N], steps: [`R = −x² + ${N}x`, `Vertex: x = −${N} / (2 × −1) = ${N / 2}`, `R = ${N / 2} × (${N} − ${N / 2}) = ${(N / 2) ** 2}`], hint: 'Find the vertex of R = −x² + Nx.' } },
]

// ---------- Variation ----------

export const variation: Record<string, Gen> = {
  direct() {
    const b = pick([1, 1, 2, 3, 4]), a = rand(1, 9), m = rand(2, 9), m2 = rand(2, 12)
    if (m === m2) return variation.direct([])
    const x1 = b * m, y1 = a * m, x2 = b * m2, y2 = a * m2
    return { key: `d${x1}${y1}${x2}`, q: `y varies directly as x, and y = ${y1} when x = ${x1}. Find y when x = ${x2}.`, answer: y2, typed: true, wrong: [(x1 * y1) / x2, y1 + x2 - x1, y1 * x2].filter(Number.isInteger), steps: ['y = kx | Direct variation.', `${y1} = k(${x1}), so k = ${frac(y1, x1)}`, `y = ${frac(y1, x1)} × ${x2} = ${y2}`], hint: 'Direct: y = kx. Find k from the first pair, then use it.' }
  },
  inverse() {
    const k = pick([12, 24, 36, 48, 60, 72, 120]), ds = Array.from({ length: k }, (_, i) => i + 1).filter(d => k % d === 0 && d > 1 && d < k)
    const [x1, x2] = shuffle(ds).slice(0, 2)
    return { key: `i${k}${x1}${x2}`, q: `y varies inversely as x, and y = ${k / x1} when x = ${x1}. Find y when x = ${x2}.`, answer: k / x2, typed: true, wrong: [((k / x1) * x2) / x1, (k / x1) * x2, k].filter(v => Number.isInteger(v) && v !== k / x2), steps: ['y = k / x, so k = xy | Inverse variation.', `k = ${x1} × ${k / x1} = ${k}`, `y = ${k} / ${x2} = ${k / x2}`], hint: 'Inverse: xy stays the same. Find k = xy first.' }
  },
  joint() {
    const k = rand(2, 6), x1 = rand(2, 6), y1 = rand(2, 6), x2 = rand(2, 9), y2 = rand(2, 9)
    return { key: `j${k}${x1}${y1}${x2}${y2}`, q: `z varies jointly as x and y. z = ${k * x1 * y1} when x = ${x1} and y = ${y1}. Find z when x = ${x2} and y = ${y2}.`, answer: k * x2 * y2, typed: true, wrong: [k * (x2 + y2), x2 * y2, k * x1 * y1 + x2 * y2], steps: ['z = kxy | Joint variation.', `${k * x1 * y1} = k(${x1})(${y1}), so k = ${k}`, `z = ${k}(${x2})(${y2}) = ${k * x2 * y2}`], hint: 'Joint: z = kxy. Find k, then use the new x and y.' }
  },
  combined() {
    const k = rand(2, 6), y1 = rand(2, 5), x1 = y1 * rand(1, 4), y2 = rand(2, 6), x2 = y2 * rand(1, 6)
    return { key: `cb${k}${x1}${y1}${x2}${y2}`, q: `z varies directly as x and inversely as y. z = ${(k * x1) / y1} when x = ${x1} and y = ${y1}. Find z when x = ${x2} and y = ${y2}.`, answer: (k * x2) / y2, typed: true, wrong: [k * x2 * y2, (k * y2) / x2, k * x2].filter(v => Number.isInteger(v)), steps: ['z = kx / y | Directly as x, inversely as y.', `${(k * x1) / y1} = k(${x1}) / ${y1}, so k = ${k}`, `z = ${k}(${x2}) / ${y2} = ${(k * x2) / y2}`], hint: 'z = kx / y. Find k first.' }
  },
  square() {
    const k = rand(1, 6), x1 = rand(2, 5), x2 = rand(2, 8)
    if (x1 === x2) return variation.square([])
    return { key: `sq${k}${x1}${x2}`, q: `y varies directly as the square of x. y = ${k * x1 * x1} when x = ${x1}. Find y when x = ${x2}.`, answer: k * x2 * x2, typed: true, wrong: [(k * x1 * x1 * x2) / x1, k * x2, k * x1 * x1 * x2].filter(Number.isInteger), steps: ['y = kx² | Directly as the square.', `${k * x1 * x1} = k(${x1 * x1}), so k = ${k}`, `y = ${k}(${x2})² = ${k * x2 * x2}`], hint: 'y = kx². Square x before multiplying.' }
  },
  kconst() {
    const kind = pick(['direct', 'inverse', 'joint'])
    const k = rand(2, 12), x = rand(2, 9), y = rand(2, 9)
    if (kind === 'direct') return { key: `kd${k}${x}`, q: `y varies directly as x, and y = ${k * x} when x = ${x}. What is the constant of variation k?`, answer: k, typed: true, wrong: [k * x * x, x, k * x - x], steps: ['y = kx', `k = y ÷ x = ${k * x} ÷ ${x} = ${k}`], hint: 'Direct: k = y ÷ x.' }
    if (kind === 'inverse') return { key: `ki${x}${y}`, q: `y varies inversely as x, and y = ${y} when x = ${x}. What is the constant of variation k?`, answer: x * y, typed: true, wrong: [x + y, y / x, x / y, y].filter(v => Number.isInteger(v) && v !== x * y), steps: ['y = k / x, so k = xy', `k = ${x} × ${y} = ${x * y}`], hint: 'Inverse: k = x × y.' }
    return { key: `kj${k}${x}${y}`, q: `z varies jointly as x and y, and z = ${k * x * y} when x = ${x} and y = ${y}. What is k?`, answer: k, typed: true, wrong: [k * x * y, k * x, x * y], steps: ['z = kxy', `k = z ÷ (xy) = ${k * x * y} ÷ ${x * y} = ${k}`], hint: 'Joint: k = z ÷ (x × y).' }
  },
  eqn() {
    const t = pick(VAR_EQ)
    return { key: 'eq' + t.w, q: `Which equation shows: ${t.w}?`, answer: t.a, wrong: t.x, steps: [t.why, `Answer: ${t.a}`], hint: '"Directly" puts the variable on top with k. "Inversely" puts it under k. "Jointly" multiplies.' }
  },
  table() {
    const kind = pick(['direct', 'inverse', 'neither'])
    const xs = shuffle([1, 2, 3, 4, 5, 6, 8, 10, 12]).slice(0, 4).sort((a, b) => a - b)
    let ys: number[]
    const k = pick([2, 3, 4, 5, 6])
    if (kind === 'direct') ys = xs.map(x => k * x)
    else if (kind === 'inverse') { const K = 120; ys = xs.map(x => K / x) }
    else ys = xs.map(x => k * x + pick([1, 2, 3]))
    if (kind === 'inverse' && ys.some(y => !Number.isInteger(y))) return variation.table([])
    const ans = ({ direct: 'direct variation', inverse: 'inverse variation', neither: 'neither' } as Record<string, string>)[kind]
    return {
      key: 't' + xs.join(',') + ys.join(','), q: 'What kind of variation does the table show?', table: [['x', ...xs], ['y', ...ys]], answer: ans, wrong: ['direct variation', 'inverse variation', 'neither', 'joint variation'].filter(w => w !== ans),
      steps: [`y ÷ x: ${xs.map((x, i) => frac(ys[i], x)).join(', ')}`, `x × y: ${xs.map((x, i) => x * ys[i]).join(', ')}`, kind === 'direct' ? 'y ÷ x is always the same: direct variation.' : kind === 'inverse' ? 'x × y is always the same: inverse variation.' : 'Neither y ÷ x nor x × y stays the same: neither.'],
      hint: 'Check y ÷ x (same each time: direct) and x × y (same each time: inverse).',
    }
  },
  word(names) {
    return pick(VAR_WORDS)(names)
  },
}
const VAR_EQ = [
  { w: 'a varies directly as b', a: 'a = kb', x: ['a = k/b', 'a = b + k', 'ab = k²'], why: 'Directly: a = kb.' },
  { w: 'a varies inversely as b', a: 'a = k/b', x: ['a = kb', 'a = b/k', 'a = k − b'], why: 'Inversely: a = k/b.' },
  { w: 'a varies jointly as b and c', a: 'a = kbc', x: ['a = kb/c', 'a = k(b + c)', 'a = k/(bc)'], why: 'Jointly: a = kbc.' },
  { w: 'a varies directly as the square of b', a: 'a = kb²', x: ['a = k/b²', 'a = 2kb', 'a = (kb)²'], why: 'Directly as the square: a = kb².' },
  { w: 'a varies inversely as the square of b', a: 'a = k/b²', x: ['a = kb²', 'a = k/(2b)', 'a = k/b'], why: 'Inversely as the square: a = k/b².' },
  { w: 'a varies directly as b and inversely as c', a: 'a = kb/c', x: ['a = kc/b', 'a = kbc', 'a = k/(bc)'], why: 'b goes on top with k, c goes underneath.' },
  { w: 'the area A of a circle varies directly as the square of its radius r', a: 'A = kr²', x: ['A = kr', 'A = k/r²', 'A = 2kr'], why: 'Directly as the square of r: A = kr². (Here k is π.)' },
  { w: 'the time t for a trip varies inversely as the speed v', a: 't = k/v', x: ['t = kv', 'v = kt', 't = k − v'], why: 'Inversely: t = k/v. (Here k is the distance.)' },
]
const VAR_WORDS: ((names: string[]) => Prob)[] = [
  () => { const K = pick([24, 36, 48, 60, 72]), ds = [2, 3, 4, 6, 8, 12].filter(d => K % d === 0 && d < K); const [w1, w2] = shuffle(ds).slice(0, 2); return { key: `farm${K}${w1}${w2}`, q: `${w1} farmers can harvest a rice field in ${K / w1} days. Working at the same rate, how many days would ${w2} farmers take?`, answer: K / w2, typed: true, wrong: [(K / w1) * w2 / w1, (K / w1) * w2, K].filter(v => Number.isInteger(v) && v !== K / w2), steps: ['More farmers, fewer days: inverse variation. | d = k / f', `k = ${w1} × ${K / w1} = ${K} farmer-days`, `d = ${K} / ${w2} = ${K / w2}`], hint: 'More workers finish sooner: inverse. Farmers × days stays the same.' } },
  names => { const who = pick(names), r = pick([60, 75, 80, 90, 100]), h1 = rand(3, 8), h2 = pick([2, 4, 5, 9, 10, 12].filter(v => v !== h1)); return { key: `pay${r}${h1}${h2}`, q: `${who} earns ₱${r * h1} for ${h1} hours of work. At the same rate, how much does ${who} earn for ${h2} hours, in pesos?`, answer: r * h2, typed: true, wrong: [(r * h1 * h1) / h2, r * h1 + h2, r * h1 * h2].filter(Number.isInteger), steps: ['Pay varies directly as hours. | P = kh', `k = ${r * h1} / ${h1} = ${r} pesos an hour`, `P = ${r} × ${h2} = ${r * h2}`], hint: 'Twice the hours, twice the pay: direct. Find the rate per hour.' } },
  () => { const pr = rand(45, 60), k1 = rand(2, 5), k2 = rand(3, 25); return { key: `rice${pr}${k1}${k2}`, q: `${k1} kg of rice cost ₱${pr * k1}. The cost varies directly as the weight. How much do ${k2} kg cost, in pesos?`, answer: pr * k2, typed: true, wrong: [pr * k1 * k2, pr + k2, (pr * k1 * k1) / k2].filter(Number.isInteger), steps: ['C = kw', `k = ${pr * k1} / ${k1} = ${pr} pesos per kg`, `C = ${pr} × ${k2} = ${pr * k2}`], hint: 'Find the price of 1 kg first.' } },
  () => { const D = pick([240, 120, 180, 360]), vs = [30, 40, 45, 60, 80, 90, 120].filter(v => D % v === 0); if (vs.length < 2) return VAR_WORDS[0]([]); const [v1, v2] = shuffle(vs).slice(0, 2); return { key: `bus${D}${v1}${v2}`, q: `A bus going at ${v1} km/h takes ${D / v1} hours for a trip. How many hours would the same trip take at ${v2} km/h?`, answer: D / v2, typed: true, wrong: [(D / v1) * v2 / v1, (D / v1) * v2, D].filter(v => Number.isInteger(v) && v !== D / v2), steps: ['Faster means less time: inverse variation. | t = k / v', `k = ${v1} × ${D / v1} = ${D} (the distance, in km)`, `t = ${D} / ${v2} = ${D / v2}`], hint: 'Speed × time stays the same (it is the distance).' } },
  () => { const t1 = rand(2, 4), t2 = t1 + rand(1, 3), g = 5; return { key: `fall${t1}${t2}`, q: `The distance a stone falls varies directly as the square of the time. It falls ${g * t1 * t1} m in ${t1} seconds. How far does it fall in ${t2} seconds?`, answer: g * t2 * t2, typed: true, wrong: [(g * t1 * t1 * t2) / t1, g * t2, g * t1 * t1 * t2].filter(Number.isInteger), steps: ['d = kt²', `k = ${g * t1 * t1} ÷ ${t1 * t1} = ${g}`, `d = ${g} × ${t2}² = ${g * t2 * t2}`], hint: 'd = kt². Square the time.' } },
  () => { const k = pick([20, 25, 30, 40]), l1 = rand(3, 6), w1 = rand(2, 5), l2 = rand(3, 8), w2 = rand(2, 6); return { key: `tile${k}${l1}${w1}${l2}${w2}`, q: `The cost of tiling a floor varies jointly as its length and width. A ${l1} m by ${w1} m floor costs ₱${k * l1 * w1 * 10}. How much for a ${l2} m by ${w2} m floor, in pesos?`, answer: k * 10 * l2 * w2, typed: true, wrong: [k * 10 * (l2 + w2), k * 10 * l1 * w1 + l2 * w2, k * l2 * w2], steps: ['C = klw | Joint variation.', `k = ${k * l1 * w1 * 10} / (${l1} × ${w1}) = ${k * 10}`, `C = ${k * 10} × ${l2} × ${w2} = ${k * 10 * l2 * w2}`], hint: 'C = k × length × width. Find k first.' } },
  () => { const K = pick([12, 18, 24, 36]), ps = [2, 3, 4, 6].filter(d => K % d === 0); const [p1, p2] = shuffle(ps).slice(0, 2); return { key: `pipe${K}${p1}${p2}`, q: `${p1} pipes fill a water tank in ${K / p1} hours. How many hours would ${p2} pipes of the same size take?`, answer: K / p2, typed: true, wrong: [(K / p1) * p2, K, (K / p1) * p2 / p1].filter(v => Number.isInteger(v) && v !== K / p2), steps: ['More pipes, less time: inverse variation.', `k = ${p1} × ${K / p1} = ${K}`, `t = ${K} / ${p2} = ${K / p2}`], hint: 'Pipes × hours stays the same.' } },
  () => { const r = pick([8, 10, 12, 15]), L1 = rand(2, 6), L2 = rand(3, 12); if (L1 === L2) return VAR_WORDS[2]([]); return { key: `fuel${r}${L1}${L2}`, q: `A jeepney uses ${L1} litres of diesel for ${r * L1} km. Fuel used varies directly as distance. How many litres does it use for ${r * L2} km?`, answer: L2, typed: true, wrong: [L1 * L2, (r * L2) / L1, L2 + L1].filter(v => Number.isInteger(v) && v !== L2), steps: ['F = kd', `k = ${L1} ÷ ${r * L1} = 1/${r} | The jeepney goes ${r} km on one litre.`, `F = ${r * L2} ÷ ${r} = ${L2}`], hint: 'Find how many km one litre goes, then divide.' } },
  () => { const c = pick([4, 5, 6, 8]), p1 = rand(2, 4), t1 = rand(2, 6), p2 = rand(2, 6), t2 = rand(2, 8), A1 = c * p1 * t1, A2 = c * p2 * t2; return { key: `paint${c}${p1}${t1}${p2}${t2}`, q: `${p1} painters take ${t1} hours to paint ${A1} m² of wall. The time varies directly as the area and inversely as the number of painters. How many hours would ${p2} painters take to paint ${A2} m²?`, answer: t2, typed: true, wrong: [t2 * p2, A2 / c, t1].filter(v => Number.isInteger(v) && v !== t2), steps: ['t = kA / p', `k = t × p ÷ A = ${t1} × ${p1} ÷ ${A1} = 1/${c} | One painter does ${c} m² an hour.`, `t = ${A2} ÷ (${c} × ${p2}) = ${t2}`], hint: 't = kA / p. Find k from the first job.' } },
]

// ---------- Radicals ----------

export const radicals: Record<string, Gen> = {
  simplify() {
    const k = rand(2, 10), m = pick(SQFREE), v = k * k * m
    if (v > 600) return radicals.simplify([])
    const part: string[] = []
    for (let f = 2; f < k; f++) if (k % f === 0) part.push(rad(f, (k / f) * (k / f) * m))
    return { key: 's' + v, q: 'Write in simplest form.', show: `√${v}`, answer: rad(k, m), wrong: [...part, rad(k * k, m), rad(m, k), rad(k, m * 2 <= 15 ? m * 2 : m + 1)], steps: [`${v} = ${k * k} × ${m} | Find the largest perfect square factor.`, `√${v} = √${k * k} × √${m}`, `= ${rad(k, m)}`], hint: `Look for the largest perfect square that divides ${v}: 4, 9, 16, 25, 36, 49, 64, 81, 100…` }
  },
  add() {
    const m = pick([2, 3, 5, 6, 7]), a = rand(1, 6), b = nz(-5, 6), j = rand(2, 4)
    const op = b < 0 ? '−' : '+'
    const ex = `${rad(a, m)} ${op} ${rad(abs(b), j * j * m)}`
    const c = a + b * j
    if (c === 0) return radicals.add([])
    return { key: ex, q: 'Simplify.', show: ex, answer: rad(c, m), wrong: [rad(a + b, m + j * j * m), rad(a + b, m), rad(a + b * j * j, m), rad(a - b * j, m)].filter(w => w !== rad(c, m)), steps: [`√${j * j * m} = ${rad(j, m)} | Simplify first: ${j * j * m} = ${j * j} × ${m}.`, `${rad(a, m)} ${op} ${abs(b)} × ${rad(j, m)} = ${rad(a, m)} ${op} ${rad(abs(b) * j, m)}`, `= ${rad(c, m)} | Like radicals: add the numbers in front, like 3x + 10x.`], hint: 'Simplify each radical first. Only like radicals (same number under √) can be added.' }
  },
  mult() {
    const pool = [2, 3, 5, 6, 7, 8, 10, 12, 14, 15, 18, 20, 21]
    const a = pick(pool), b = pick(pool), ca = pick([1, 1, 2, 3]), cb = pick([1, 1, 2, 4])
    if (a === b && ca === cb) return radicals.mult([])
    const [k, m] = simp(a * b), C = ca * cb * k
    const ex = `${rad(ca, a)} × ${rad(cb, b)}`
    const [s1, s2] = simp(a + b)
    return { key: ex, q: 'Multiply and simplify.', show: ex, answer: rad(C, m), wrong: [rad(ca * cb * s1, s2), rad(ca * cb * k * k, m), rad(ca + cb, a * b === m ? a * b + 1 : m), rad(C + 1, m)], steps: [`${ca * cb === 1 ? '' : `${ca} × ${cb} = ${ca * cb}, and `}√${a} × √${b} = √${a * b} | √a × √b = √(ab)`, `√${a * b} = ${rad(k, m)}`, `${ca * cb === 1 ? '' : `${ca * cb} × ${rad(k, m)} = `}${rad(C, m)}`], hint: 'Multiply the numbers outside together and the numbers inside together, then simplify.' }
  },
  ration() {
    const b = pick([2, 3, 5, 6, 7]), clean = Math.random() < 0.6
    const a = clean ? b * rand(1, 5) : pick([1, 3, 5, 7, 9].filter(x => x % b !== 0 && x !== b))
    const ans = clean ? rad(a / b, b) : `${a === 1 ? '' : a}√${b}/${b}`
    return { key: `r${a}/${b}`, q: 'Simplify by rationalising the denominator.', show: `${a}/√${b}`, answer: ans, wrong: [rad(a, b), `√${b}/${a}`, clean ? rad(a, 1) : `${a}√${b}`, `${a}/${b}`].filter(w => w !== ans), steps: [`${a}/√${b} × √${b}/√${b} | Multiply top and bottom by √${b}: this is multiplying by 1.`, `= ${a}√${b}/${b} | √${b} × √${b} = ${b}`, ...(clean ? [`= ${ans} | ${a} ÷ ${b} = ${a / b}`] : [])], hint: `Multiply the top and bottom by √${b}.` }
  },
  binom() {
    const k = rand(0, 2)
    if (k === 0) {
      const a = pick([2, 3, 5, 6, 7, 10, 11]), b = rand(1, 4)
      return { key: `c${a}${b}`, q: 'Multiply.', show: `(√${a} + ${b})(√${a} − ${b})`, answer: a - b * b, typed: true, wrong: [a + b * b, a - b, a * a - b * b], steps: ['(x + y)(x − y) = x² − y² | Conjugates.', `= (√${a})² − ${b}²`, `= ${a} − ${b * b} = ${n(a - b * b)}`], hint: 'These are conjugates: the middle terms cancel. (√a)² = a.' }
    }
    if (k === 1) {
      const a = pick([2, 3, 5, 6, 7, 10]), b = pick([2, 3, 5, 6, 7, 10].filter(x => x !== a))
      return { key: `cc${a}${b}`, q: 'Multiply.', show: `(√${a} + √${b})(√${a} − √${b})`, answer: a - b, typed: true, wrong: [a + b, (a - b) * 2, a * b], steps: ['(x + y)(x − y) = x² − y²', `= ${a} − ${b} = ${n(a - b)}`], hint: 'Difference of two squares: the √ disappears when you square.' }
    }
    const a = pick([2, 3, 5, 6, 7]), b = rand(1, 5)
    const ans = `${b * b + a} + ${rad(2 * b, a)}`
    return { key: `sq${a}${b}`, q: 'Expand and simplify.', show: `(${b} + √${a})²`, answer: ans, wrong: [`${b * b + a}`, `${b * b + a} + ${rad(b, a)}`, `${b * b} + ${rad(2 * b, a)}`, `${b * b + a * a} + ${rad(2 * b, a)}`], steps: ['(x + y)² = x² + 2xy + y² | Do not forget the middle term.', `= ${b}² + 2(${b})(√${a}) + (√${a})²`, `= ${b * b} + ${rad(2 * b, a)} + ${a}`, `= ${ans}`], hint: '(x + y)² is not x² + y². There is a middle term 2xy.' }
  },
  eq() {
    const c = rand(2, 9), a = pick([1, 1, 2, 3]), x = rand(-3, 20), b = c * c - a * x
    const inside = terms([[a, 'x'], [b, '']])
    return { key: `e${inside}${c}`, q: 'Solve.', show: `√(${inside}) = ${c}`, answer: x, typed: true, wrong: [(c - b) / a, (c * c + b) / a, c * c].filter(v => Number.isInteger(v) && v !== x), steps: [`${inside} = ${c * c} | Square both sides.`, `${terms([[a, 'x']])} = ${n(c * c - b)}`, `x = ${n(x)}`, `Check: √(${n(a * x + b)}) = ${c} ✓ | Always check: squaring can add false answers.`], hint: 'Square both sides to remove the square root, then solve.' }
  },
  exp() {
    const t = pick([[4, 2, 1], [4, 2, 3], [9, 2, 3], [8, 3, 2], [27, 3, 2], [16, 4, 3], [16, 2, 3], [25, 2, 3], [32, 5, 2], [64, 3, 2], [81, 4, 3], [125, 3, 2], [36, 2, 3], [49, 2, 3], [100, 2, 3], [64, 2, 3]])
    const [B, d, pp] = t, r = Math.round(B ** (1 / d)), v = r ** pp, root = d === 2 ? '√' : d === 3 ? '∛' : d === 4 ? '∜' : '⁵√'
    return { key: `x${B}${d}${pp}`, q: 'Find the value.', show: `${B}^(${pp}/${d})`, answer: v, typed: true, wrong: [(B * pp) / d, r * pp, B ** pp / d, r ** (pp + 1)].filter(w => Number.isInteger(w) && w < 1e6), steps: [`${B}^(${pp}/${d}) = (${root}${B})^(${pp}) | The bottom of the exponent is the root, the top is the power.`, `${root}${B} = ${r}`, `${r}^(${pp}) = ${v}`], hint: 'Take the root first (the denominator), then the power (the numerator).' }
  },
}

// ---------- Trigonometric ratios ----------

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]]
const VAL: Record<string, string> = { 'sin 30°': '1/2', 'cos 30°': '√3/2', 'tan 30°': '√3/3', 'sin 45°': '√2/2', 'cos 45°': '√2/2', 'tan 45°': '1', 'sin 60°': '√3/2', 'cos 60°': '1/2', 'tan 60°': '√3' }
const VALS = ['1/2', '√3/2', '√3/3', '√2/2', '1', '√3', '2', '√2']

export const trig: Record<string, Gen> = {
  ratio() {
    const [a, b, c] = pick(TRIPLES), flip = Math.random() < 0.5
    const opp = flip ? b : a, adj = flip ? a : b
    const f = pick(['sin', 'cos', 'tan'])
    const ans = f === 'sin' ? frac(opp, c) : f === 'cos' ? frac(adj, c) : frac(opp, adj)
    const fig: Fig = { t: 'tri', deg: (Math.atan2(opp, adj) * 180) / Math.PI, ang: 'θ', opp: String(opp), adj: String(adj), hyp: String(c) }
    return {
      key: `${f}${opp},${adj}`, q: `What is ${f} θ?`, fig, figAll: true, answer: ans, wrong: [frac(opp, c), frac(adj, c), frac(opp, adj), frac(adj, opp), frac(c, opp)].filter(w => w !== ans),
      steps: [`Opposite θ: ${opp}. Adjacent (next to θ): ${adj}. Hypotenuse (across from the right angle): ${c}.`, `${f} θ = ${f === 'sin' ? 'opposite / hypotenuse' : f === 'cos' ? 'adjacent / hypotenuse' : 'opposite / adjacent'} | SOH-CAH-TOA`, `= ${f === 'sin' ? opp : f === 'cos' ? adj : opp}/${f === 'tan' ? adj : c}${ans !== `${f === 'sin' ? opp : f === 'cos' ? adj : opp}/${f === 'tan' ? adj : c}` ? ` = ${ans}` : ''}`],
      hint: 'SOH: sin = opposite/hypotenuse. CAH: cos = adjacent/hypotenuse. TOA: tan = opposite/adjacent.',
    }
  },
  side() {
    const t = pick(SIDE_CASES)
    const k = rand(2, 12)
    const r = t(k)
    return { key: r.key, q: r.q, fig: r.fig, figAll: true, answer: r.a, typed: typeof r.a === 'number', wrong: r.w, steps: r.s, hint: 'In a 30-60-90 triangle the sides are x, x√3, 2x (short leg opposite 30°). In a 45-45-90 triangle they are x, x, x√2.' }
  },
  special() {
    const key = pick(Object.keys(VAL))
    return { key: 'v' + key, q: 'What is the exact value?', show: key, answer: VAL[key], wrong: shuffle(VALS.filter(v => v !== VAL[key])), steps: [key.includes('45') ? 'Use the 45-45-90 triangle with sides 1, 1, √2.' : 'Use the 30-60-90 triangle with sides 1, √3, 2 (1 is opposite 30°).', `${key} = ${VAL[key]}`], hint: 'Draw the special triangle: 1, √3, 2 for 30° and 60°; 1, 1, √2 for 45°.' }
  },
  expr() {
    const t = pick(TRIG_EXPR)
    return { key: 'e' + t.e, tag: ET, q: 'Find the exact value. No calculator.', show: t.e, answer: t.a, wrong: shuffle(['1', '1/2', '3/4', '1/4', '3/2', '2', '√3', '√3/2', '0'].filter(v => v !== t.a)), steps: t.s, hint: 'Replace each ratio with its exact value, then work it out.' }
  },
  pyth() {
    const [a, b, c] = pick(TRIPLES), miss = rand(0, 2)
    const lbl = [String(a), String(b), String(c)]
    lbl[miss] = '?'
    const ans = [a, b, c][miss]
    return { key: `py${a}${b}${c}${miss}`, q: 'Find the missing side.', fig: { t: 'tri', deg: (Math.atan2(a, b) * 180) / Math.PI, ang: '', opp: lbl[0], adj: lbl[1], hyp: lbl[2] }, figAll: true, answer: ans, typed: true, wrong: miss === 2 ? [a + b, a * a + b * b, c + 1] : [c - (miss ? a : b), c * c - (miss ? a : b) ** 2, c + (miss ? a : b)], steps: miss === 2 ? [`c² = a² + b² | Pythagorean theorem.`, `c² = ${a * a} + ${b * b} = ${c * c}`, `c = ${c}`] : [`leg² = c² − (other leg)²`, `= ${c * c} − ${(miss ? a : b) ** 2} = ${ans * ans}`, `leg = ${ans}`], hint: 'a² + b² = c², where c is the hypotenuse (across from the right angle).' }
  },
  word() {
    return pick(TRIG_WORDS)()
  },
}
type Side = { key: string; q: string; fig: Fig; a: number | string; w: (number | string)[]; s: string[] }
const SIDE_CASES: ((k: number) => Side)[] = [
  k => ({ key: `30h${k}`, q: 'Find the side marked ?.', fig: { t: 'tri', deg: 30, ang: '30°', hyp: String(2 * k), opp: '?' }, a: k, w: [2 * k * 2, k + 1, 2 * k], s: ['sin 30° = opposite / hypotenuse', `? = ${2 * k} × sin 30° = ${2 * k} × 1/2`, `= ${k}`] }),
  k => ({ key: `60h${k}`, q: 'Find the side marked ?.', fig: { t: 'tri', deg: 60, ang: '60°', hyp: String(2 * k), adj: '?' }, a: k, w: [4 * k, k + 2, 2 * k], s: ['cos 60° = adjacent / hypotenuse', `? = ${2 * k} × cos 60° = ${2 * k} × 1/2`, `= ${k}`] }),
  k => ({ key: `30o${k}`, q: 'Find the hypotenuse.', fig: { t: 'tri', deg: 30, ang: '30°', opp: String(k), hyp: '?' }, a: 2 * k, w: [k, k * 3, k + 2], s: ['sin 30° = opposite / hypotenuse', `1/2 = ${k} / ?`, `? = ${2 * k} | The hypotenuse is twice the side opposite 30°.`] }),
  k => ({ key: `45l${k}`, q: 'Find the hypotenuse.', fig: { t: 'tri', deg: 45, ang: '45°', adj: String(k), opp: String(k), hyp: '?' }, a: rad(k, 2), w: [String(2 * k), rad(k, 3), rad(2 * k, 2), String(k * k)], s: ['45-45-90: the hypotenuse is a leg × √2.', `? = ${k} × √2 = ${rad(k, 2)}`] }),
  k => ({ key: `60o${k}`, q: 'Find the side marked ?.', fig: { t: 'tri', deg: 60, ang: '60°', adj: String(k), opp: '?' }, a: rad(k, 3), w: [String(2 * k), rad(k, 2), rad(2 * k, 3), String(k * 3)], s: ['tan 60° = opposite / adjacent', `? = ${k} × tan 60° = ${k} × √3`, `= ${rad(k, 3)}`] }),
  k => ({ key: `30a${k}`, q: 'Find the side marked ?.', fig: { t: 'tri', deg: 30, ang: '30°', opp: String(k), adj: '?' }, a: rad(k, 3), w: [String(2 * k), rad(k, 2), String(k), rad(2 * k, 3)], s: ['In a 30-60-90 triangle, the side next to 30° is √3 times the side opposite it. | Sides x, x√3, 2x.', `? = ${k} × √3 = ${rad(k, 3)}`] }),
  k => ({ key: `45h${k}`, q: 'Find each leg.', fig: { t: 'tri', deg: 45, ang: '45°', hyp: rad(k, 2), adj: '?' }, a: k, w: [2 * k, k * k, k + 1], s: ['45-45-90: hypotenuse = leg × √2', `leg = ${rad(k, 2)} ÷ √2 = ${k}`] }),
]
const TRIG_EXPR = [
  { e: 'sin² 30° + cos² 30°', a: '1', s: ['(1/2)² + (√3/2)²', '= 1/4 + 3/4 = 1 | sin²θ + cos²θ = 1 for every angle.'] },
  { e: 'sin 30° + cos 60°', a: '1', s: ['= 1/2 + 1/2', '= 1'] },
  { e: '2 sin 30°', a: '1', s: ['= 2 × 1/2', '= 1'] },
  { e: 'tan 45° + sin 30°', a: '3/2', s: ['= 1 + 1/2', '= 3/2'] },
  { e: 'sin 60° × cos 30°', a: '3/4', s: ['= √3/2 × √3/2', '= 3/4'] },
  { e: 'tan 60° × tan 30°', a: '1', s: ['= √3 × √3/3', '= 3/3 = 1'] },
  { e: 'sin 30° × cos 60°', a: '1/4', s: ['= 1/2 × 1/2', '= 1/4'] },
  { e: 'cos² 45°', a: '1/2', s: ['= (√2/2)²', '= 2/4 = 1/2'] },
  { e: 'tan² 60°', a: '3', s: ['= (√3)²', '= 3'] },
  { e: '4 sin² 60°', a: '3', s: ['= 4 × (√3/2)²', '= 4 × 3/4 = 3'] },
  { e: 'sin 90° − cos 60°', a: '1/2', s: ['sin 90° = 1, cos 60° = 1/2', '= 1 − 1/2 = 1/2'] },
  { e: 'tan 45° − 2 cos 60°', a: '0', s: ['= 1 − 2 × 1/2', '= 1 − 1 = 0'] },
]
const TRIG_WORDS: (() => Prob)[] = [
  () => { const L = 2 * rand(2, 8); return { key: `lad60${L}`, q: `A ${L}-m ladder leans against a wall. It makes a 60° angle with the ground. How far is the foot of the ladder from the wall, in metres?`, fig: { t: 'tri', deg: 60, ang: '60°', hyp: `${L} m`, adj: '?' }, answer: L / 2, typed: true, wrong: [L, L * 2, L / 2 + 1], steps: ['cos 60° = adjacent / hypotenuse', `? = ${L} × cos 60° = ${L} × 1/2`, `= ${L / 2} m`], hint: 'The ladder is the hypotenuse. The ground is next to the 60° angle: use cos.' } },
  () => { const L = 2 * rand(2, 8); return { key: `lad30${L}`, q: `A ${L}-m ladder leans against a wall, making a 30° angle with the ground. How high up the wall does it reach, in metres?`, fig: { t: 'tri', deg: 30, ang: '30°', hyp: `${L} m`, opp: '?' }, answer: L / 2, typed: true, wrong: [L, L * 2, L / 2 + 1], steps: ['sin 30° = opposite / hypotenuse', `? = ${L} × 1/2 = ${L / 2} m`], hint: 'The wall is opposite the angle at the ground: use sin.' } },
  () => { const d = rand(5, 30); return { key: `tree${d}`, q: `From a point ${d} m from the foot of a coconut tree, the angle of elevation to the top is 45°. How tall is the tree, in metres? (Measure from the ground.)`, fig: { t: 'tri', deg: 45, ang: '45°', adj: `${d} m`, opp: '?' }, answer: d, typed: true, wrong: [2 * d, d / 2, d + 1].filter(Number.isInteger), steps: ['tan 45° = height / distance', `1 = ? / ${d}`, `? = ${d} m`], hint: 'tan 45° = 1, so the height equals the distance.' } },
  () => { const L = 2 * rand(10, 40); return { key: `kite${L}`, q: `A kite string is ${L} m long and makes a 30° angle with the ground. How high is the kite above the hand, in metres?`, fig: { t: 'tri', deg: 30, ang: '30°', hyp: `${L} m`, opp: '?' }, answer: L / 2, typed: true, wrong: [L, L * 2, L / 3].filter(Number.isInteger), steps: ['sin 30° = height / string', `? = ${L} × 1/2 = ${L / 2} m`], hint: 'The string is the hypotenuse; the height is opposite the 30° angle.' } },
  () => { const h = rand(1, 6) * 10; return { key: `ramp${h}`, q: `A wheelchair ramp rises ${h} cm and makes a 30° angle with the ground. How long is the ramp's sloping surface, in cm?`, fig: { t: 'tri', deg: 30, ang: '30°', opp: `${h} cm`, hyp: '?' }, answer: 2 * h, typed: true, wrong: [h, h / 2, 3 * h], steps: ['sin 30° = rise / ramp', `1/2 = ${h} / ?`, `? = ${2 * h} cm`], hint: 'Opposite 30° is half the hypotenuse.' } },
]

export const G9 = { quadeq, quadfn, variation, radicals, trig }
