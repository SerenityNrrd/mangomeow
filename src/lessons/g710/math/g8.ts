// Grade 8 generators: factoring, linear functions and their graphs, systems of linear equations, probability.
import { frac, gcd, n, nz, p, pick, poly, rand, sg, shuffle, terms, type Gen, type Prob } from './kit'
import type { Fig } from './fig'

const abs = Math.abs
const ET = 'Entrance-test style'
const xb = (b: number, a = 1) => terms([[a, 'x'], [b, '']])
const pair = (x: number, y: number) => `(${n(x)}, ${n(y)})`

// ---------- Factoring ----------

/** (x + r)(x + s), smaller number first so the same factors are always written the same way. */
const fx = (r: number, s: number) => { const [a, b] = r <= s ? [r, s] : [s, r]; return a === b ? `(${xb(a)})²` : `(${xb(a)})(${xb(b)})` }
const mono = (g: number, e: number) => (e === 0 ? String(g) : `${g === 1 ? '' : g}${e === 1 ? 'x' : 'x²'}`)

export const factoring: Record<string, Gen> = {
  gcf() {
    const g = rand(2, 9), e = rand(0, 2)
    let a = rand(1, 7), b = nz(-9, 9)
    while (gcd(a, b) !== 1) { a = rand(1, 7); b = nz(-9, 9) }
    const cs = e === 0 ? [g * a, g * b] : e === 1 ? [g * a, g * b, 0] : [g * a, g * b, 0, 0]
    const inner = xb(b, a)
    const out = mono(g, e)
    const ans = `${out}(${inner})`
    const wrong = [
      e ? `${g}(${poly(e === 1 ? [a, b, 0] : [a, b, 0, 0])})` : `${g}(${xb(g * b, a)})`,
      `${out}(${xb(g * b, a)})`,
      `${out}(${xb(-b, a)})`,
      e ? `${mono(1, e)}(${xb(g * b, g * a)})` : `${g * a}(x ${sg(b)})`,
    ]
    return {
      key: poly(cs), q: 'Factor completely.', show: poly(cs), answer: ans, wrong,
      steps: [`GCF of ${g * a} and ${abs(g * b)} is ${g}.${e ? ` Both terms have at least ${mono(1, e)}.` : ''}`, `GCF = ${out}`, `${poly(cs)} ÷ ${out} = ${inner} | Divide each term by the GCF.`, `= ${ans}`, `Check: multiply back, ${out}(${inner}) = ${poly(cs)} ✓`],
      hint: 'Find the greatest factor that divides every term, numbers and letters, and take it out.',
    }
  },
  dos() {
    const pp = pick([1, 1, 1, 2, 3, 4, 5]), q = rand(1, 12)
    if (gcd(pp, q) !== 1) return factoring.dos([])
    const k = Math.random() < 0.25 ? pick([2, 3, 5]) : 1
    const ex = poly([k * pp * pp, 0, -k * q * q])
    const K = k > 1 ? String(k) : ''
    const P = pp === 1 ? 'x' : `${pp}x`
    const ans = `${K}(${P} + ${q})(${P} − ${q})`
    return {
      key: ex, q: 'Factor completely.', show: ex, answer: ans,
      wrong: [`${K}(${P} − ${q})²`, `${K}(${P} + ${q})²`, pp === 1 ? (q === 1 ? `${K}x(x − 1)` : `${K}(x − ${q * q})(x + 1)`) : `${K}(${pp * pp}x + ${q})(x − ${q})`, ...(k > 1 ? [`(${P} + ${q})(${P} − ${q})`] : [`(${P} + ${q})(${P} + ${q})`])],
      steps: [...(k > 1 ? [`${ex} = ${k}(${poly([pp * pp, 0, -q * q])}) | Take out the common factor ${k} first.`] : []), `${poly([pp * pp, 0, -q * q])} = (${P})² − ${q}² | Both terms are perfect squares.`, `a² − b² = (a + b)(a − b) | Difference of two squares.`, `= ${ans}`],
      hint: 'Is each term a perfect square, with a minus between them? Then a² − b² = (a + b)(a − b).',
    }
  },
  tri() {
    const r = nz(-9, 9), s = nz(-9, 9)
    if (r === s || r === -s) return factoring.tri([])
    const ex = poly([1, r + s, r * s])
    const ans = fx(r, s)
    const same = (a: number, b: number) => (a === r && b === s) || (a === s && b === r)
    const cands: number[][] = [[-r, -s], [r, -s], [-r, s], [1, r * s], [-1, -r * s], [r + s, 1]]
    const wrong = cands.filter(([a, b]) => !same(a, b)).map(([a, b]) => fx(a, b))
    return {
      key: ex, q: 'Factor.', show: ex, answer: ans, wrong,
      fig: r > 0 && s > 0 && r <= 6 && s <= 6 ? ({ t: 'area', p: r, q: s } as Fig) : undefined,
      steps: [`Find two numbers that multiply to ${n(r * s)} and add to ${n(r + s)}.`, `${n(r)} × ${p(s)} = ${n(r * s)} and ${n(r)} + ${p(s)} = ${n(r + s)} | Check both: the product and the sum.`, `= ${ans}`, `Check: ${ans} = ${ex} ✓ | Multiply out (FOIL).`],
      hint: `The two numbers must multiply to ${n(r * s)} (the last term) and add to ${n(r + s)} (the middle coefficient). Watch the signs.`,
    }
  },
  tria() {
    const a = pick([2, 3, 5]), r = nz(-7, 7), s = nz(-6, 6)
    if (gcd(a, r) !== 1 || a * s + r === 0) return factoring.tria([])
    const ex = poly([a, a * s + r, r * s])
    const f = (rr: number, ss: number) => `(${xb(rr, a)})(${xb(ss)})`
    const ans = f(r, s)
    const wrong = [f(s, r), f(-r, -s), f(r, -s), f(-r, s)].filter(w => w !== ans)
    return {
      key: ex, q: 'Factor.', show: ex, answer: ans, wrong: [...wrong, `(${xb(r)})(${xb(s, a)})`],
      steps: [`a·c = ${a} × ${p(r * s)} = ${n(a * r * s)}. Find two numbers that multiply to ${n(a * r * s)} and add to ${n(a * s + r)}: ${n(a * s)} and ${n(r)}.`, `${poly([a, 0, 0])} ${sg(a * s)}x ${sg(r)}x ${sg(r * s)} | Split the middle term.`, `${a}x(${xb(s)}) ${sg(r)}(${xb(s)}) | Group and factor each pair.`.replace('+ 1(', '+ (').replace('− 1(', '− ('), `= ${ans}`],
      hint: 'Try factor pairs of the first and last terms, and check the middle term by multiplying out.',
    }
  },
  which() {
    const r = nz(-8, 8), s = nz(-8, 8)
    if (r === s || r === -s) return factoring.which([])
    const ex = poly([1, r + s, r * s])
    const bad = [-r, -s, r + s, r * s, 1, -1, 2, -2, 3].filter(t => t !== r && t !== s && t !== 0)
    return {
      key: 'w' + ex, q: 'Which is a factor of this expression?', show: ex, answer: xb(r), wrong: [...new Set(bad)].slice(0, 5).map(t => xb(t)),
      steps: [`${ex} = ${fx(r, s)}`, `So the factors are ${xb(r)} and ${xb(s)}.`, `Check with the factor theorem: put x = ${n(-r)}: ${poly([1, r + s, r * s]).replace(/x/g, `(${n(-r)})`)} = 0 ✓`],
      hint: 'Factor it first, or test each choice: (x − a) is a factor when putting x = a gives 0.',
    }
  },
  trick() {
    const k = rand(0, 2)
    if (k === 0) {
      const B = rand(4, 12), C = rand(2, 9), A = B * C
      return { key: `t0${A}${B}`, tag: ET, q: `If x² − y² = ${A} and x + y = ${B}, what is x − y?`, answer: C, typed: true, wrong: [A - B, A / 2, B - C], steps: ['x² − y² = (x + y)(x − y) | Difference of two squares.', `${A} = ${B}(x − y)`, `x − y = ${A} ÷ ${B} = ${C}`], hint: 'Factor x² − y². You know one of the factors.' }
    }
    if (k === 1) {
      const a = rand(1, 9), b = rand(1, 9), S = a + b, P = a * b
      return { key: `t1${S}${P}`, tag: ET, q: `If x + y = ${S} and xy = ${P}, what is x² + y²?`, answer: S * S - 2 * P, typed: true, wrong: [S * S, S * S - P, S * S + 2 * P], steps: ['(x + y)² = x² + 2xy + y²', `${S}² = x² + y² + 2(${P})`, `x² + y² = ${S * S} − ${2 * P} = ${S * S - 2 * P}`], hint: 'Square x + y, then take away the 2xy part.' }
    }
    const m = pick([50, 100, 30, 40, 60, 20]), d = rand(1, 7), A = m + d, B = m - d
    return { key: `t2${A}${B}`, tag: ET, q: `Work out without a calculator: ${A}² − ${B}²`, answer: A * A - B * B, typed: true, wrong: [(A - B) ** 2, 2 * m * d, (A - B) * 2], steps: ['a² − b² = (a + b)(a − b)', `= (${A} + ${B})(${A} − ${B})`, `= ${A + B} × ${A - B} = ${A * A - B * B}`], hint: 'Use a² − b² = (a + b)(a − b). The numbers become easy.' }
  },
}

// ---------- Linear functions ----------

/** y = mx + b written the usual way. */
const lineEq = (m: number | string, b: number) => {
  const ms = typeof m === 'number' ? (m === 1 ? 'x' : m === -1 ? '−x' : `${n(m)}x`) : `${m}x`
  return m === 0 ? `y = ${n(b)}` : `y = ${ms}${b ? ' ' + sg(b) : ''}`
}
function twoPoints(lo = -6, hi = 6) {
  for (;;) {
    const x1 = rand(lo, hi), y1 = rand(lo, hi), x2 = rand(lo, hi), y2 = rand(lo, hi)
    if (x1 !== x2 && y1 !== y2 && abs(x1 - x2) + abs(y1 - y2) > 3) return { x1, y1, x2, y2 }
  }
}
function slopeProb(q: string, fig: Fig | undefined, figAll: boolean, x1: number, y1: number, x2: number, y2: number, keyp: string): Prob {
  const dy = y2 - y1, dx = x2 - x1
  const steps = [`m = (y₂ − y₁) / (x₂ − x₁) | Rise over run.`, `= (${n(y2)} − ${p(y1)}) / (${n(x2)} − ${p(x1)})`, `= ${n(dy)} / ${n(dx)}`, `= ${frac(dy, dx)}`]
  const hint = 'Slope = change in y ÷ change in x. Subtract in the same order on top and bottom.'
  if (dy % dx === 0) return { key: keyp, q, fig, figAll, answer: dy / dx, typed: true, wrong: [-dy / dx, ...(dx % dy === 0 ? [dx / dy] : []), dy + dx, -(dx / dy)].filter(Number.isInteger), steps, hint }
  return { key: keyp, q, fig, figAll, answer: frac(dy, dx), wrong: [frac(dx, dy), frac(-dy, dx), frac(-dx, dy), frac(dy + dx, dx)], steps, hint }
}

export const linearfn: Record<string, Gen> = {
  slope() {
    const { x1, y1, x2, y2 } = twoPoints(-8, 8)
    return slopeProb(`Find the slope of the line through (${n(x1)}, ${n(y1)}) and (${n(x2)}, ${n(y2)}).`, { t: 'plane', lo: -9, hi: 9, pts: [{ x: x1, y: y1 }, { x: x2, y: y2 }], lines: [{ p: [x1, y1], q: [x2, y2] }], legs: [x1, y1, x2, y2] }, false, x1, y1, x2, y2, `${x1},${y1},${x2},${y2}`)
  },
  graph() {
    const { x1, y1, x2, y2 } = twoPoints(-5, 5)
    return slopeProb('What is the slope of the line? Use the two marked points.', { t: 'plane', lo: -6, hi: 6, pts: [{ x: x1, y: y1 }, { x: x2, y: y2 }], lines: [{ p: [x1, y1], q: [x2, y2] }] }, true, x1, y1, x2, y2, `g${x1},${y1},${x2},${y2}`)
  },
  intercept() {
    const A = nz(-5, 6), B = nz(-5, 6)
    if (abs(A) === abs(B)) return linearfn.intercept([])
    const L = (abs(A) * abs(B)) / gcd(A, B), C = L * pick([1, 2, -1, -2].filter(k => abs(k * L) <= 40))
    const xi = C / A, yi = C / B
    const askY = Math.random() < 0.5
    const ex = `${terms([[A, 'x'], [B, 'y']])} = ${n(C)}`
    const ans = askY ? yi : xi
    return {
      key: ex + askY, q: `What is the ${askY ? 'y' : 'x'}-intercept of the line?`, show: ex, answer: ans, typed: true, wrong: [askY ? xi : yi, C, -ans],
      steps: askY ? [`Put x = 0. | The y-intercept is where the line crosses the y-axis, where x = 0.`, `${terms([[B, 'y']])} = ${n(C)}`, `y = ${n(yi)}`] : [`Put y = 0. | The x-intercept is where the line crosses the x-axis, where y = 0.`, `${terms([[A, 'x']])} = ${n(C)}`, `x = ${n(xi)}`],
      hint: askY ? 'On the y-axis, x is 0.' : 'On the x-axis, y is 0.',
    }
  },
  eq2() {
    const m = nz(-4, 4), b = nz(-6, 6), x1 = rand(-4, 2), x2 = x1 + rand(1, 4), y1 = m * x1 + b, y2 = m * x2 + b
    const ans = lineEq(m, b)
    return {
      key: `${x1},${y1},${x2},${y2}`, q: `Which equation is the line through (${n(x1)}, ${n(y1)}) and (${n(x2)}, ${n(y2)})?`, answer: ans,
      wrong: [lineEq(-m, b), lineEq(m, -b), lineEq(m, y1 + m * x1), lineEq(b, m), lineEq(m, y1)],
      steps: [`m = (${n(y2)} − ${p(y1)}) / (${n(x2)} − ${p(x1)}) = ${n(y2 - y1)} / ${x2 - x1} = ${n(m)}`, `${n(y1)} = ${n(m)}(${n(x1)}) + b | Put one point into y = mx + b.`, `${n(y1)} = ${n(m * x1)} + b`, `b = ${n(b)}`, ans],
      hint: 'Find the slope first. Then put one point into y = mx + b to find b.',
    }
  },
  eval() {
    const m = nz(-6, 6), b = nz(-10, 10), k = nz(-5, 5)
    const f = `f(x) = ${terms([[m, 'x'], [b, '']])}`
    return { key: f + k, q: `Find f(${n(k)}).`, show: f, answer: m * k + b, typed: true, wrong: [m * k - b, -m * k + b, m + k + b], steps: [`f(${n(k)}) = ${m === 1 ? '' : m === -1 ? '−' : n(m)}(${n(k)}) ${sg(b)} | Replace x with ${n(k)}.`, `= ${n(m * k)} ${sg(b)}`, `= ${n(m * k + b)}`], hint: `Put ${n(k)} in place of x, in brackets.` }
  },
  match() {
    const m = nz(-3, 3), b = nz(-4, 4)
    const x1 = m > 0 ? -2 : 1, x2 = x1 + 1
    const ans = lineEq(m, b)
    return {
      key: 'm' + ans, q: 'Which equation matches the line?', fig: { t: 'plane', lo: -6, hi: 6, lines: [{ p: [x1, m * x1 + b], q: [x2, m * x2 + b] }], pts: [{ x: 0, y: b }] }, figAll: true, answer: ans,
      wrong: [lineEq(-m, b), lineEq(m, -b), lineEq(b === m ? m + 1 : b, m), lineEq(-m, -b)],
      steps: [`The line crosses the y-axis at ${n(b)}, so b = ${n(b)}.`, `Move 1 to the right: the line goes ${m > 0 ? 'up' : 'down'} ${abs(m)}. So m = ${n(m)}.`, ans],
      hint: 'Read b where the line crosses the y-axis. Then go 1 to the right and see how far it goes up or down: that is m.',
    }
  },
  word(names) {
    return pick(LIN_WORDS)(names)
  },
}
const LIN_WORDS: ((names: string[]) => Prob)[] = [
  () => { const f = pick([15, 20, 25]), r = pick([5, 6, 8, 10]), x = rand(3, 12); return { key: `fare${f}${r}${x}`, q: `A tricycle fare in pesos is y = ${r}x + ${f}, where x is the number of kilometres. What is the fare for ${x} km?`, answer: r * x + f, typed: true, wrong: [f * x + r, r * x, (r + f) * x], steps: [`y = ${r}(${x}) + ${f}`, `= ${r * x} + ${f} = ${r * x + f}`], hint: 'Put the kilometres in for x.' } },
  () => { const f = pick([15, 20, 25]), r = pick([5, 6, 8, 10]); return { key: `rate${f}${r}`, q: `A tricycle fare in pesos is y = ${r}x + ${f}, where x is the number of kilometres. By how many pesos does the fare go up for each extra kilometre?`, answer: r, typed: true, wrong: [f, r + f, f - r], steps: [`The slope is ${r}. | The slope is the change in y for each 1 added to x.`, `So the fare goes up ₱${r} per km. The ₱${f} is the starting amount (the y-intercept).`], hint: 'Which number is multiplied by x? That is the rate.' } },
  () => { const d = pick([4, 5, 6, 8, 10]), t = rand(6, 20), V = d * t; return { key: `tank${V}${d}`, q: `A water drum holds ${V} litres. It drains at ${d} litres per minute, so the water left is y = ${V} − ${d}x after x minutes. After how many minutes is it empty?`, answer: t, typed: true, wrong: [V - d, V + d, t + 1], steps: ['Empty means y = 0. | This is the x-intercept.', `0 = ${V} − ${d}x`, `${d}x = ${V}`, `x = ${t}`], hint: 'Empty means y = 0. Solve for x.' } },
  names => { const who = pick(names), s = pick([40, 50, 60, 75]), st = rand(2, 10) * 20, w1 = rand(1, 3), w2 = w1 + rand(2, 5); return { key: `save${s}${st}${w1}${w2}`, q: `${who} saves the same amount every week. After ${w1} week${w1 > 1 ? 's' : ''} ${who} had ₱${st + s * w1}; after ${w2} weeks, ₱${st + s * w2}. How much does ${who} save each week, in pesos?`, answer: s, typed: true, wrong: [(st + s * w2) / w2, s * (w2 - w1), st].filter(Number.isInteger), steps: ['Rate = change in money ÷ change in weeks | This is the slope.', `= (${st + s * w2} − ${st + s * w1}) ÷ (${w2} − ${w1})`, `= ${s * (w2 - w1)} ÷ ${w2 - w1} = ${s}`], hint: 'Slope = (change in pesos) ÷ (change in weeks).' } },
  names => { const who = pick(names), s = pick([40, 50, 60, 75]), st = rand(2, 10) * 20, w1 = rand(1, 3), w2 = w1 + rand(2, 5); return { key: `start${s}${st}${w1}${w2}`, q: `${who} saves the same amount every week. After ${w1} week${w1 > 1 ? 's' : ''} ${who} had ₱${st + s * w1}; after ${w2} weeks, ₱${st + s * w2}. How much did ${who} have at the start, in pesos?`, answer: st, typed: true, wrong: [s, st + s * w1 - s * w2 + st > 0 ? st + s : st - s, st + s * w1], steps: [`Rate = (${st + s * w2} − ${st + s * w1}) ÷ ${w2 - w1} = ${s} a week`, `y = ${s}x + b. Put in (${w1}, ${st + s * w1}): ${st + s * w1} = ${s * w1} + b`, `b = ${st} | The y-intercept is the amount at week 0.`], hint: 'Find the weekly rate first, then work back to week 0.' } },
  () => { const g = pick([2, 3, 4]), h0 = rand(3, 12), t = rand(3, 10); return { key: `plant${g}${h0}${t}`, q: `A seedling is ${h0} cm tall and grows ${g} cm a week. Its height is h = ${g}t + ${h0} after t weeks. How tall is it after ${t} weeks, in cm?`, answer: g * t + h0, typed: true, wrong: [h0 * t + g, g * t, (g + h0) * t], steps: [`h = ${g}(${t}) + ${h0}`, `= ${g * t + h0}`], hint: 'Put the number of weeks in for t.' } },
]

// ---------- Systems of linear equations ----------

const sys = (a: string, b: string) => `${a}\n${b}`
function solution() { return { x: rand(-5, 7), y: rand(-5, 7) } }
function pairWrong(x: number, y: number) { return [pair(y, x), pair(-x, y), pair(x, -y), pair(x + 1, y - 1), pair(-x, -y)].filter(s => s !== pair(x, y)) }

export const systems: Record<string, Gen> = {
  sub() {
    const { x, y } = solution(), m = nz(-3, 3), b = y - m * x, a = nz(-4, 4), c = nz(-3, 3), d = a * x + c * y
    const e1 = lineEq(m, b), e2 = `${terms([[a, 'x'], [c, 'y']])} = ${n(d)}`
    if (a + c * m === 0) return systems.sub([])
    return {
      key: e1 + e2, q: 'Solve the system by substitution.', show: sys(e1, e2), answer: pair(x, y), wrong: pairWrong(x, y),
      steps: [`${terms([[a, 'x']])} ${c < 0 ? '−' : '+'} ${abs(c) === 1 ? '' : abs(c)}(${terms([[m, 'x'], [b, '']])}) = ${n(d)} | Put the first equation in for y.`, `${terms([[a + c * m, 'x'], [c * b, '']])} = ${n(d)} | Distribute and combine.`, `${terms([[a + c * m, 'x']])} = ${n(d - c * b)}`, `x = ${n(x)}`, `y = ${n(m)}(${n(x)}) ${sg(b)} = ${n(y)} | Put x back into the first equation.`, `Solution: ${pair(x, y)}`],
      hint: 'Replace y in the second equation with what the first equation says y is.',
    }
  },
  elim() {
    const { x, y } = solution(), a1 = nz(-4, 5), b1 = nz(1, 5), k = pick([1, 1, 2, 3])
    let a2 = nz(-4, 5)
    const b2 = -b1 * k
    if (a2 === 0) a2 = 2
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y
    const e1 = `${terms([[a1, 'x'], [b1, 'y']])} = ${n(c1)}`, e2 = `${terms([[a2, 'x'], [b2, 'y']])} = ${n(c2)}`
    const A = a1 * k + a2, C = c1 * k + c2
    if (A === 0) return systems.elim([])
    return {
      key: e1 + e2, q: 'Solve the system by elimination.', show: sys(e1, e2), answer: pair(x, y), wrong: pairWrong(x, y),
      steps: [...(k > 1 ? [`${terms([[a1 * k, 'x'], [b1 * k, 'y']])} = ${n(c1 * k)} | Multiply the first equation by ${k}.`] : []), `${terms([[A, 'x']])} = ${n(C)} | Add the equations: the y terms cancel.`, `x = ${n(x)}`, `${n(a1)}(${n(x)}) + ${b1}y = ${n(c1)} | Put x into the first equation.`, `${b1 === 1 ? '' : b1}y = ${n(c1 - a1 * x)}`, `y = ${n(y)}`, `Solution: ${pair(x, y)}`],
      hint: 'Add (or subtract) the equations so one letter cancels. Solve, then put the value back.',
    }
  },
  value() {
    const { x, y } = solution(), a1 = nz(1, 4), b1 = nz(1, 4), a2 = nz(1, 4)
    const b2 = -b1
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y
    const ask = pick(['x', 'y', 'x + y'])
    const ans = ask === 'x' ? x : ask === 'y' ? y : x + y
    return {
      key: `v${a1}${b1}${a2}${c1}${c2}${ask}`, tag: ask === 'x + y' ? ET : undefined, q: `${terms([[a1, 'x'], [b1, 'y']])} = ${n(c1)} and ${terms([[a2, 'x'], [b2, 'y']])} = ${n(c2)}. What is ${ask}?`, answer: ans, typed: true, wrong: [ask === 'x' ? y : x, -ans, x - y, x * y],
      steps: [`${terms([[a1 + a2, 'x']])} = ${n(c1 + c2)} | Add the equations: the y terms cancel.`, `x = ${n(x)}`, `${terms([[b1, 'y']])} = ${n(c1)} − ${p(a1 * x)} = ${n(c1 - a1 * x)}`, `y = ${n(y)}`, ...(ask === 'x + y' ? [`x + y = ${n(x)} + ${p(y)} = ${n(x + y)}`] : [])],
      hint: 'The y terms are opposites. Add the two equations.',
    }
  },
  graph() {
    for (;;) {
      const x = rand(-4, 4), y = rand(-4, 4), m1 = nz(-3, 3), m2 = nz(-3, 3)
      if (m1 === m2) continue
      const b1 = y - m1 * x, b2 = y - m2 * x
      if (abs(b1) > 6 || abs(b2) > 6) continue
      return {
        key: `g${x}${y}${m1}${m2}`, q: 'The graph shows two lines. What is the solution of the system?', fig: { t: 'plane', lo: -6, hi: 6, lines: [{ p: [0, b1], q: [1, b1 + m1] }, { p: [0, b2], q: [1, b2 + m2] }] }, figAll: true, answer: pair(x, y), wrong: pairWrong(x, y),
        steps: ['The solution is the point on both lines. | Where they cross.', `They cross at x = ${n(x)}, y = ${n(y)}.`, `Check in ${lineEq(m1, b1)}: ${n(m1)}(${n(x)}) ${sg(b1)} = ${n(y)} ✓`, `Solution: ${pair(x, y)}`],
        hint: 'Find where the two lines cross. Read x first, then y.',
      }
    }
  },
  count() {
    const kind = pick(['one', 'none', 'many'])
    const a = nz(-4, 4), b = nz(1, 4), c = nz(-8, 8), k = pick([2, 3, -2])
    const e1 = `${terms([[a, 'x'], [b, 'y']])} = ${n(c)}`
    let e2: string
    if (kind === 'many') e2 = `${terms([[a * k, 'x'], [b * k, 'y']])} = ${n(c * k)}`
    else if (kind === 'none') e2 = `${terms([[a * k, 'x'], [b * k, 'y']])} = ${n(c * k + pick([1, 2, 3, -1]))}`
    else e2 = `${terms([[a * k + 1, 'x'], [b * k, 'y']])} = ${n(c * k)}`
    const ans = kind === 'one' ? 'exactly one' : kind === 'none' ? 'no solution' : 'infinitely many'
    return {
      key: e1 + e2, q: 'How many solutions does the system have?', show: sys(e1, e2), answer: ans, wrong: ['exactly one', 'no solution', 'infinitely many', 'exactly two'].filter(s => s !== ans),
      steps: kind === 'one' ? ['The x and y coefficients are not in the same ratio. | The slopes are different.', 'The lines cross once: exactly one solution.'] : [`Multiply the first equation by ${n(k)}: ${terms([[a * k, 'x'], [b * k, 'y']])} = ${n(c * k)}`, kind === 'many' ? 'It is the same as the second equation: the same line.' : 'Same left side, different right side: parallel lines.', kind === 'many' ? 'Every point on the line works: infinitely many solutions.' : 'Parallel lines never meet: no solution.'],
      hint: 'Compare the equations. Is one a multiple of the other? Same left side but different right side means parallel lines.',
    }
  },
  word(names) {
    return pick(SYS_WORDS)(names)
  },
}

function sw(key: string, q: string, ans: number, wrong: number[], vars: string, e1: string, e2: string, solve: string[], hint: string): Prob {
  return { key, q, answer: ans, typed: true, wrong, steps: [`Let ${vars}.`, `${e1} and ${e2} | Write two equations.`, ...solve], hint }
}
const SYS_WORDS: ((names: string[]) => Prob)[] = [
  () => { const pa = pick([60, 80, 100]), pc = pick([30, 40, 50]), A = rand(2, 9), C = rand(2, 12), N = A + C, T = pa * A + pc * C; return sw(`tix${pa}${pc}${A}${C}`, `At a school play, adult tickets cost ₱${pa} and student tickets cost ₱${pc}. ${N} tickets were sold for ₱${T}. How many adult tickets were sold?`, A, [C, T / pa, N - A + 1].filter(Number.isInteger), 'a = adult tickets, s = student tickets', `a + s = ${N}`, `${pa}a + ${pc}s = ${T}`, [`s = ${N} − a | From the first equation.`, `${pa}a + ${pc}(${N} − a) = ${T}`, `${pa - pc}a + ${pc * N} = ${T}`, `${pa - pc}a = ${T - pc * N}`, `a = ${A}`], 'Two facts: how many tickets, and how much money. Write an equation for each.') },
  names => { const [a, b] = two(names), m = rand(10, 30), ba = rand(4, 12), T1 = 3 * m + 4 * ba, T2 = 2 * m + 5 * ba; return sw(`fruit${m}${ba}`, `${a} buys 3 mangoes and 4 bananas for ₱${T1}. ${b} buys 2 mangoes and 5 bananas for ₱${T2} at the same stall. How much is one mango, in pesos?`, m, [ba, Math.round(T1 / 7), m + ba].filter(v => v !== m), 'm = price of a mango, b = price of a banana', `3m + 4b = ${T1}`, `2m + 5b = ${T2}`, [`6m + 8b = ${2 * T1} | Multiply the first by 2.`, `6m + 15b = ${3 * T2} | Multiply the second by 3.`, `7b = ${3 * T2 - 2 * T1} | Subtract.`, `b = ${ba}`, `3m + ${4 * ba} = ${T1}, so m = ${m}`], 'Make the mango terms the same in both equations, then subtract.') },
  () => { const x = rand(10, 60), y = rand(2, x - 1), S = x + y, D = x - y; return sw(`sd${S}${D}`, `Two numbers add up to ${S}. Their difference is ${D}. What is the larger number?`, x, [y, S / 2, D].filter(Number.isInteger), 'x = the larger number, y = the smaller', `x + y = ${S}`, `x − y = ${D}`, [`2x = ${S + D} | Add the equations.`, `x = ${x}`], 'Add the two equations: y cancels.') },
  () => { const c = rand(5, 30), pg = rand(3, 15), H = c + pg, L = 2 * c + 4 * pg; return sw(`farm${H}${L}`, `A farm in the bukid has chickens and pigs. There are ${H} heads and ${L} legs. How many pigs are there?`, pg, [c, L / 4, H - pg + 1].filter(Number.isInteger), 'c = chickens, p = pigs', `c + p = ${H}`, `2c + 4p = ${L}`, [`2c + 2p = ${2 * H} | Double the first equation.`, `2p = ${L - 2 * H} | Subtract it from the second.`, `p = ${pg}`], 'Each animal has one head. Chickens have 2 legs, pigs 4.') },
  names => { const [a, b] = two(names), d = rand(2, 9), y = rand(8, 20), S = 2 * y + d; return sw(`age${S}${d}`, `${a} is ${d} years older than ${b}. The sum of their ages is ${S}. How old is ${a}?`, y + d, [y, S / 2, S - d].filter(Number.isInteger), `a = ${a}'s age, b = ${b}'s age`, `a = b + ${d}`, `a + b = ${S}`, [`(b + ${d}) + b = ${S}`, `2b = ${S - d}`, `b = ${y}`, `a = ${y} + ${d} = ${y + d}`], 'Write one equation for the difference and one for the sum.') },
  () => { const j = rand(3, 12), t = rand(3, 15), N = j + t, W = 4 * j + 3 * t; return sw(`veh${N}${W}`, `A terminal has ${N} vehicles, all jeepneys (4 wheels) and tricycles (3 wheels). There are ${W} wheels in all. How many jeepneys are there?`, j, [t, W / 4, N - j + 1].filter(Number.isInteger), 'j = jeepneys, t = tricycles', `j + t = ${N}`, `4j + 3t = ${W}`, [`3j + 3t = ${3 * N} | Multiply the first by 3.`, `j = ${W - 3 * N} | Subtract from the second.`], 'One equation counts vehicles, the other counts wheels.') },
  () => { const ps = pick([15, 18, 20]), pl = pick([25, 30, 35]), L = rand(5, 25), S = rand(5, 30), N = L + S, T = ps * S + pl * L; return sw(`soda${ps}${pl}${N}${T}`, `A sari-sari store sold ${N} bottles of juice today, small ones at ₱${ps} and big ones at ₱${pl}. Sales were ₱${T}. How many big bottles were sold?`, L, [S, T / pl, N - L + 1].filter(Number.isInteger), 'b = big bottles, s = small bottles', `b + s = ${N}`, `${pl}b + ${ps}s = ${T}`, [`${pl}b + ${ps}(${N} − b) = ${T} | s = ${N} − b.`, `${pl - ps}b = ${T - ps * N}`, `b = ${L}`], 'Write one equation for the number of bottles, one for the money.') },
  () => { const nb = rand(20, 45), pe = rand(8, 20), T1 = 2 * nb + 3 * pe, T2 = nb + 2 * pe; return sw(`nbpen${nb}${pe}`, `2 notebooks and 3 pens cost ₱${T1}. 1 notebook and 2 pens cost ₱${T2}. How much is one pen, in pesos?`, pe, [nb, T1 - T2, Math.round(T2 / 3)].filter(v => v !== pe), 'n = a notebook, p = a pen', `2n + 3p = ${T1}`, `n + 2p = ${T2}`, [`2n + 4p = ${2 * T2} | Double the second equation.`, `p = ${2 * T2 - T1} | Subtract the first equation.`], 'Make the notebook terms match, then subtract.') },
]
const two = (names: string[]) => { const a = pick(names); const rest = names.filter(m => m !== a); return [a, rest.length ? pick(rest) : 'Carlo'] }

// ---------- Probability ----------

const POOL = ['1/2', '1/3', '1/4', '2/3', '3/4', '1/6', '5/6', '0', '1']
const COLORS = [{ l: 'red', c: 'red' }, { l: 'yellow', c: 'yellow' }, { l: 'green', c: 'green' }, { l: 'white', c: 'white' }]

export const probability: Record<string, Gen> = {
  bag() {
    const cs = shuffle(COLORS).slice(0, 3).map(c => ({ ...c, n: rand(1, 7) }))
    const tot = cs.reduce((s, c) => s + c.n, 0)
    const two = Math.random() < 0.3
    const pickC = two ? cs.slice(0, 2) : [cs[0]]
    const k = pickC.reduce((s, c) => s + c.n, 0)
    const what = pickC.map(c => c.l).join(' or ')
    return {
      key: cs.map(c => c.l + c.n).join(',') + what, q: `A bag has ${cs.map(c => `${c.n} ${c.l}`).join(', ')} marbles. One marble is picked without looking. What is P(${what})?`, fig: { t: 'bag', groups: cs.map(c => ({ l: c.l, n: c.n, c: c.c })) },
      answer: frac(k, tot), wrong: [frac(k, tot - k), frac(tot - k, tot), frac(1, tot), frac(k, tot + 1), ...POOL],
      steps: [`Total marbles = ${cs.map(c => c.n).join(' + ')} = ${tot} | All the equally likely outcomes.`, `${what[0].toUpperCase() + what.slice(1)} marbles: ${k} | The favourable outcomes.`, `P(${what}) = ${k}/${tot}${frac(k, tot) !== `${k}/${tot}` ? ` = ${frac(k, tot)}` : ''}`],
      hint: 'Probability = favourable outcomes ÷ all outcomes. The bottom is the total number of marbles.',
    }
  },
  die() {
    const ev = pick(DIE_EVENTS)
    const k = [1, 2, 3, 4, 5, 6].filter(ev.f).length
    return {
      key: ev.l, q: `A fair die is rolled once. What is the probability of rolling ${ev.l}?`, answer: frac(k, 6), wrong: [frac(6 - k, 6), frac(k, 5), frac(1, 6), ...POOL],
      steps: ['There are 6 equally likely outcomes: 1, 2, 3, 4, 5, 6.', `Favourable: ${[1, 2, 3, 4, 5, 6].filter(ev.f).join(', ') || 'none'} (${k})`, `P = ${k}/6${frac(k, 6) !== `${k}/6` ? ` = ${frac(k, 6)}` : ''}`],
      hint: 'List the faces that work, then divide by 6.',
    }
  },
  two() {
    if (Math.random() < 0.35) {
      const ev = pick([{ l: 'two heads', k: 1 }, { l: 'exactly one head', k: 2 }, { l: 'at least one head', k: 3 }, { l: 'no heads', k: 1 }])
      return { key: 'coin' + ev.l, q: `Two coins are tossed. What is the probability of ${ev.l}?`, answer: frac(ev.k, 4), wrong: [frac(ev.k, 3), frac(4 - ev.k, 4), frac(1, 2), ...POOL], steps: ['Outcomes: HH, HT, TH, TT | 4 equally likely outcomes. HT and TH are different.', `Favourable: ${ev.k}`, `P = ${ev.k}/4${frac(ev.k, 4) !== `${ev.k}/4` ? ` = ${frac(ev.k, 4)}` : ''}`], hint: 'List all 4 outcomes. Heads-tails and tails-heads count separately.' }
    }
    const s = rand(2, 12), k = 6 - abs(s - 7)
    const ways: string[] = []
    for (let a = 1; a <= 6; a++) { const b = s - a; if (b >= 1 && b <= 6) ways.push(`(${a}, ${b})`) }
    return { key: 'dice' + s, q: `Two fair dice are rolled. What is the probability that the sum is ${s}?`, answer: frac(k, 36), wrong: [frac(1, 11), frac(k, 12), frac(k, 6), frac(k + 1, 36)], steps: ['There are 6 × 6 = 36 equally likely outcomes.', `Sum ${s}: ${ways.join(', ')} (${k} way${k === 1 ? '' : 's'})`, `P = ${k}/36${frac(k, 36) !== `${k}/36` ? ` = ${frac(k, 36)}` : ''}`], hint: 'There are 36 outcomes, not 11: the sums are not equally likely. Count the pairs that make the sum.' }
  },
  spinner() {
    const k = pick([5, 6, 8, 10]), ev = pick(SPIN_EVENTS(k))
    const labels = Array.from({ length: k }, (_, i) => String(i + 1))
    const m = labels.map(Number).filter(ev.f).length
    return {
      key: `sp${k}${ev.l}`, q: `The spinner has ${k} equal parts. What is the probability of landing on ${ev.l}?`, fig: { t: 'spin', labels }, figAll: true, answer: frac(m, k), wrong: [frac(k - m, k), frac(m, k - m), frac(1, k), ...POOL],
      steps: [`${k} equal parts: ${k} equally likely outcomes.`, `Favourable: ${labels.filter(l => ev.f(+l)).join(', ') || 'none'} (${m})`, `P = ${m}/${k}${frac(m, k) !== `${m}/${k}` ? ` = ${frac(m, k)}` : ''}`],
      hint: 'Count the parts that work, then divide by the number of parts.',
    }
  },
  complement() {
    const d = pick([5, 8, 10, 12, 20]), a = rand(1, d - 1)
    const ev = pick(['it rains tomorrow', 'the jeepney is full', 'a seed sprouts', 'the barangay team wins'])
    const not = ev.replace('it rains', 'it does not rain').replace('is full', 'is not full').replace('sprouts', 'does not sprout').replace('wins', 'does not win')
    return { key: `c${a}/${d}${ev}`, q: `The probability that ${ev} is ${frac(a, d)}. What is the probability that ${not}?`, answer: frac(d - a, d), wrong: [frac(a, d - a), frac(d, a), frac(a, d) === frac(d - a, d) ? '1' : frac(a, d), '0', ...POOL], steps: ['P(not A) = 1 − P(A) | An event either happens or it does not: the two add to 1.', `= 1 − ${frac(a, d)}`, `= ${frac(d - a, d)}`], hint: 'The probabilities of "happens" and "does not happen" add to 1.' }
  },
  raffle(names) {
    const who = pick(names), N = pick([50, 100, 120, 200, 250, 300]), k = rand(1, 10)
    return { key: `raf${N}${k}`, q: `${N} raffle tickets were sold at the fiesta. ${who} bought ${k}. One winning ticket is drawn. What is the probability that ${who} wins?`, answer: frac(k, N), wrong: [frac(1, N), frac(k, N - k), frac(1, k), frac(N - k, N)], steps: [`All tickets: ${N} equally likely outcomes.`, `${who}'s tickets: ${k}`, `P = ${k}/${N}${frac(k, N) !== `${k}/${N}` ? ` = ${frac(k, N)}` : ''}`], hint: 'Favourable outcomes are the tickets bought; all outcomes are all tickets sold.' }
  },
  count() {
    const t = pick([
      { q: 'A coin is tossed and a die is rolled. How many outcomes are possible?', a: 12, w: [8, 36, 2], s: ['Coin: 2 outcomes. Die: 6 outcomes.', '2 × 6 = 12 | Multiply when two things happen together.'] },
      { q: 'Three coins are tossed. How many outcomes are possible?', a: 8, w: [6, 3, 4], s: ['Each coin: 2 outcomes.', '2 × 2 × 2 = 8'] },
      { q: 'Two dice are rolled. How many outcomes are possible?', a: 36, w: [12, 11, 6], s: ['Each die: 6 outcomes.', '6 × 6 = 36'] },
      { q: 'A canteen sells 4 kinds of rice meals and 3 kinds of drinks. How many meal-and-drink combinations are there?', a: 12, w: [7, 24, 4], s: ['4 meals, 3 drinks.', '4 × 3 = 12'] },
      { q: 'Mika has 5 blouses and 3 skirts. How many different outfits of one blouse and one skirt can she make?', a: 15, w: [8, 10, 30], s: ['5 blouses, 3 skirts.', '5 × 3 = 15'] },
      { q: 'A coin is tossed 4 times. How many outcomes are possible?', a: 16, w: [8, 4, 24], s: ['Each toss: 2 outcomes.', '2 × 2 × 2 × 2 = 16'] },
    ])
    return { key: 'cnt' + t.a + t.q.slice(0, 10), q: t.q, answer: t.a, typed: true, wrong: t.w, steps: t.s, hint: 'Multiply the number of choices at each step.' }
  },
  expect() {
    const t = pick([
      () => { const N = 6 * rand(5, 30), f = rand(1, 6); return { key: `ed${N}${f}`, q: `A fair die is rolled ${N} times. About how many times would you expect to roll a ${f}?`, a: N / 6, w: [N / 2, N - N / 6, 6], s: [`P(${f}) = 1/6`, `Expected = 1/6 × ${N} = ${N / 6}`] } },
      () => { const k = pick([4, 5, 8, 10]), N = k * rand(5, 25); return { key: `es${N}${k}`, q: `A spinner has ${k} equal parts, one of them labelled "Libre". It is spun ${N} times. About how many times would you expect it to land on "Libre"?`, a: N / k, w: [N / 2, k, N - N / k], s: [`P(Libre) = 1/${k}`, `Expected = 1/${k} × ${N} = ${N / k}`] } },
      () => { const N = 2 * rand(10, 60); return { key: `ec${N}`, q: `A coin is tossed ${N} times. About how many heads would you expect?`, a: N / 2, w: [N / 4, N, 2], s: ['P(heads) = 1/2', `Expected = 1/2 × ${N} = ${N / 2}`] } },
    ])()
    return { key: t.key, q: t.q, answer: t.a, typed: true, wrong: t.w, steps: t.s, hint: 'Expected count = probability × number of tries.' }
  },
}
const DIE_EVENTS = [
  { l: 'an even number', f: (v: number) => v % 2 === 0 }, { l: 'an odd number', f: (v: number) => v % 2 === 1 },
  { l: 'a number greater than 4', f: (v: number) => v > 4 }, { l: 'a number less than 3', f: (v: number) => v < 3 },
  { l: 'a prime number', f: (v: number) => [2, 3, 5].includes(v) }, { l: 'a multiple of 3', f: (v: number) => v % 3 === 0 },
  { l: 'a factor of 6', f: (v: number) => 6 % v === 0 }, { l: 'a 7', f: () => false }, { l: 'a number from 1 to 6', f: () => true },
  { l: 'a number greater than 1', f: (v: number) => v > 1 },
]
const SPIN_EVENTS = (k: number) => [
  { l: 'an even number', f: (v: number) => v % 2 === 0 }, { l: `a number greater than ${k - 3}`, f: (v: number) => v > k - 3 },
  { l: 'a multiple of 3', f: (v: number) => v % 3 === 0 }, { l: 'a prime number', f: (v: number) => [2, 3, 5, 7].includes(v) },
  { l: 'a number less than 4', f: (v: number) => v < 4 },
]

export const G8 = { factoring, linearfn, systems, probability }
