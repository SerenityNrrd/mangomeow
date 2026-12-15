// Grade 10 generators: arithmetic and geometric sequences and series, polynomial division with the remainder
// and factor theorems, circles (arcs, chords, inscribed angles), coordinate geometry, permutations and
// combinations. Several kinds are written like college entrance test items.
import { bk, frac, n, nz, p, pick, poly, pow, rand, sg, shuffle, terms, type Gen, type Prob } from './kit'
import type { Fig } from './fig'
import { rad, simp } from './g9'

const abs = Math.abs
const ET = 'Entrance-test style'
const pt = (x: number, y: number) => `(${n(x)}, ${n(y)})`
const seq = (ts: string[]) => ts.join(', ') + ', …'

// ---------- Sequences and series ----------

export const sequences: Record<string, Gen> = {
  arnth() {
    const a = nz(-10, 20), d = nz(-6, 9), k = rand(10, 40)
    const an = a + (k - 1) * d
    return { key: `an${a},${d},${k}`, q: `What is term number ${k} of this arithmetic sequence?`, show: seq([0, 1, 2, 3].map(i => n(a + i * d))), answer: an, typed: true, wrong: [a + k * d, a + (k - 2) * d, k * d], steps: [`a₁ = ${n(a)}, d = ${n(d)} | The common difference: subtract any term from the next.`, `aₙ = a₁ + (n − 1)d`, `a${sub(k)} = ${n(a)} + ${k - 1}${bk(d)}`, `= ${n(a)} ${sg((k - 1) * d)} = ${n(an)}`], hint: 'aₙ = a₁ + (n − 1)d. Use n − 1, not n: the first term has no d added.' }
  },
  arsum() {
    const a = nz(-5, 15), d = nz(-3, 6), k = rand(6, 25)
    const an = a + (k - 1) * d, S = (k * (a + an)) / 2
    return { key: `as${a},${d},${k}`, q: `Find the sum of the first ${k} terms of this arithmetic sequence.`, show: seq([0, 1, 2, 3].map(i => n(a + i * d))), answer: S, typed: true, wrong: [k * (a + an), (k * (a + an + d)) / 2, an * k / 2].filter(Number.isInteger), steps: [`a₁ = ${n(a)}, d = ${n(d)}`, `a${sub(k)} = ${n(a)} + ${k - 1}${bk(d)} = ${n(an)} | Find the last term first.`, `Sₙ = n(a₁ + aₙ) / 2`, `= ${k}(${n(a)} ${sg(an)}) / 2 = ${n(S)}`], hint: 'Sₙ = n(first + last) / 2. Find the last term first.' }
  },
  geonth() {
    const a = pick([1, 2, 3, 4, 5, -1, -2]), r = pick([2, 3, -2, -3, 2]), k = rand(4, r === 2 || r === -2 ? 9 : 7)
    const v = a * r ** (k - 1)
    return { key: `gn${a},${r},${k}`, q: `What is term number ${k} of this geometric sequence?`, show: seq([0, 1, 2, 3].map(i => n(a * r ** i))), answer: v, typed: true, wrong: [a * r ** k, a * r * (k - 1), (a * r) ** (k - 1), -v].filter(w => w !== v), steps: [`a₁ = ${n(a)}, r = ${n(r)} | The common ratio: divide any term by the one before.`, `aₙ = a₁ × r^(n − 1)`, `a${sub(k)} = ${n(a)} × ${p(r)}^(${k - 1})`, `= ${n(a)} × ${n(r ** (k - 1))} = ${n(v)}`], hint: 'aₙ = a₁ × r^(n − 1).' }
  },
  geosum() {
    const a = pick([1, 2, 3, 5]), r = pick([2, 3]), k = rand(4, r === 2 ? 8 : 6)
    const S = (a * (r ** k - 1)) / (r - 1)
    return { key: `gs${a},${r},${k}`, q: `Find the sum of the first ${k} terms of this geometric sequence.`, show: seq([0, 1, 2].map(i => n(a * r ** i))), answer: S, typed: true, wrong: [a * r ** k - 1, a * r ** (k - 1), (a * (r ** (k + 1) - 1)) / (r - 1)], steps: [`a₁ = ${a}, r = ${r}`, `Sₙ = a₁(rⁿ − 1) / (r − 1)`, `= ${a}(${r}^(${k}) − 1) / ${r - 1}`, `= ${a}(${r ** k - 1}) / ${r - 1} = ${S}`], hint: 'Sₙ = a₁(rⁿ − 1) / (r − 1). Or add the terms one by one.' }
  },
  inf() {
    const [pp, q] = pick([[1, 2], [1, 3], [1, 4], [-1, 2], [2, 3], [-1, 3], [3, 4]])
    const a = (q - pp) * rand(1, 6) * (pp < 0 ? 1 : 1)
    const S = (a * q) / (q - pp)
    const terms4 = [0, 1, 2, 3].map(i => frac(a * pp ** i, q ** i))
    return { key: `inf${a},${pp}/${q}`, tag: ET, q: 'Find the sum of this infinite geometric series.', show: terms4.map((t, i) => (i === 0 ? t : t.startsWith('−') ? ` − ${t.slice(1)}` : ` + ${t}`)).join('') + (pp < 0 ? ' − …' : ' + …'), answer: S, typed: true, wrong: [(a * q) / (q + pp), a * q, a + (a * pp) / q, 2 * a].filter(w => Number.isInteger(w) && w !== S), steps: [`a₁ = ${a}, r = ${frac(pp, q)} | |r| < 1, so the sum exists.`, 'S = a₁ / (1 − r)', `= ${a} / (1 − ${pp < 0 ? `(${frac(pp, q)})` : frac(pp, q)}) = ${a} / ${frac(q - pp, q)}`, `= ${n(S)}`], hint: 'S = a₁ / (1 − r), when −1 < r < 1.' }
  },
  means() {
    if (Math.random() < 0.4) {
      const g = pick([[4, 9], [2, 8], [3, 12], [4, 25], [2, 18], [5, 20], [9, 16], [1, 49], [3, 27]])
      const m = Math.round(Math.sqrt(g[0] * g[1]))
      return { key: `gm${g}`, q: `What is the positive geometric mean of ${g[0]} and ${g[1]}?`, answer: m, typed: true, wrong: [(g[0] + g[1]) / 2, g[0] * g[1], g[1] - g[0]].filter(Number.isInteger), steps: [`Geometric mean = √(${g[0]} × ${g[1]}) | ${g[0]}, ?, ${g[1]} is geometric when ? ÷ ${g[0]} = ${g[1]} ÷ ?.`, `= √${g[0] * g[1]} = ${m}`], hint: 'The geometric mean of a and b is √(ab).' }
    }
    const k = rand(2, 5), d = nz(-5, 8), A = rand(-10, 20), B = A + (k + 1) * d
    const which = rand(1, k)
    return { key: `am${A},${B},${k},${which}`, q: `${k} arithmetic means are put between ${n(A)} and ${n(B)}. What is mean number ${which}?`, answer: A + which * d, typed: true, wrong: [A + which * ((B - A) / k), (A + B) / 2, A + d].filter(w => Number.isInteger(w) && w !== A + which * d), steps: [`There are ${k + 2} terms in all: ${n(A)} is the 1st, ${n(B)} is the ${k + 2}th.`, `${n(B)} = ${n(A)} + ${k + 1}d, so d = ${n(B - A)} ÷ ${k + 1} = ${n(d)}`, `Mean ${which} = ${n(A)} + ${which}${bk(d)} = ${n(A + which * d)}`], hint: `${k} means between two numbers make ${k + 1} equal steps.` }
  },
  which() {
    const kind = pick(['ar', 'ge', 'ne'])
    let ts: number[], ans: string, wrong: string[], steps: string[]
    if (kind === 'ar') { const a = rand(-5, 12), d = nz(-6, 7); ts = [0, 1, 2, 3].map(i => a + i * d); ans = `arithmetic, d = ${n(d)}`; wrong = [`geometric, r = ${n(d)}`, `arithmetic, d = ${n(-d)}`, 'neither']; steps = [`Differences: ${ts.slice(1).map((t, i) => n(t - ts[i])).join(', ')} | All the same.`, ans] }
    else if (kind === 'ge') { const a = pick([1, 2, 3, 5, -2]), r = pick([2, 3, -2, 4]); ts = [0, 1, 2, 3].map(i => a * r ** i); ans = `geometric, r = ${n(r)}`; wrong = [`arithmetic, d = ${n(ts[1] - ts[0])}`, `geometric, r = ${n(-r)}`, 'neither']; steps = [`Ratios: ${ts.slice(1).map((t, i) => n(t / ts[i])).join(', ')} | All the same.`, ans] }
    else { const t = pick([[1, 4, 9, 16], [1, 1, 2, 3, 5], [2, 3, 5, 8], [1, 3, 7, 15], [2, 5, 10, 17], [1, 2, 4, 7]]); ts = t; ans = 'neither'; wrong = [`arithmetic, d = ${n(t[1] - t[0])}`, `geometric, r = ${n(t[1] / t[0])}`, `arithmetic, d = ${n(t[2] - t[1])}`]; steps = [`Differences: ${t.slice(1).map((x, i) => n(x - t[i])).join(', ')} | Not all the same.`, `Ratios: ${t.slice(1).map((x, i) => frac(x, t[i])).join(', ')} | Not all the same.`, 'Neither arithmetic nor geometric.'] }
    return { key: 'w' + ts.join(','), q: 'What kind of sequence is this?', show: seq(ts.map(n)), answer: ans, wrong, steps, hint: 'Check the differences (same: arithmetic) and the ratios (same: geometric).' }
  },
  formula() {
    const d = nz(-5, 7), a = nz(-6, 12), c = a - d
    if (d === c || c === 0) return sequences.formula([])
    const f = (m: number, b: number) => `aₙ = ${terms([[m, 'n'], [b, '']])}`
    return { key: `f${a},${d}`, q: 'Which formula gives the nth term?', show: seq([0, 1, 2, 3].map(i => n(a + i * d))), answer: f(d, c), wrong: [f(a, d), f(d, a), f(d, c + 2 * d === c ? c + 1 : -c), f(c, d)], steps: [`d = ${n(d)}`, `aₙ = a₁ + (n − 1)d = ${n(a)} + (n − 1)${bk(d)}`, `= ${terms([[d, 'n'], [c, '']])} | Distribute and combine.`, `Check n = 1: ${n(d)} ${sg(c)} = ${n(a)} ✓`], hint: 'aₙ = a₁ + (n − 1)d, then simplify. Check with n = 1.' }
  },
  word(names) {
    return pick(SEQ_WORDS)(names)
  },
}
const sub = (k: number) => String(k).split('').map(ch => '₀₁₂₃₄₅₆₇₈₉'[+ch]).join('')
const SEQ_WORDS: ((names: string[]) => Prob)[] = [
  names => { const who = pick(names), a = pick([10, 15, 20]), d = pick([5, 10]), k = rand(8, 20); return { key: `save${a}${d}${k}`, q: `${who} saves ₱${a} in week 1, ₱${a + d} in week 2, ₱${a + 2 * d} in week 3, and so on. How much does ${who} save in week ${k}, in pesos?`, answer: a + (k - 1) * d, typed: true, wrong: [a + k * d, a * k, a + (k - 2) * d], steps: [`a₁ = ${a}, d = ${d}`, `a${sub(k)} = ${a} + ${k - 1}(${d}) = ${a + (k - 1) * d}`], hint: 'Arithmetic: aₙ = a₁ + (n − 1)d.' } },
  names => { const who = pick(names), a = pick([10, 15, 20]), d = pick([5, 10]), k = rand(6, 16); const S = (k * (2 * a + (k - 1) * d)) / 2; return { key: `tot${a}${d}${k}`, q: `${who} saves ₱${a} in week 1, ₱${a + d} in week 2, ₱${a + 2 * d} in week 3, and so on. How much has ${who} saved in all after ${k} weeks, in pesos?`, answer: S, typed: true, wrong: [a + (k - 1) * d, k * (2 * a + (k - 1) * d), a * k], steps: [`Last week: ${a} + ${k - 1}(${d}) = ${a + (k - 1) * d}`, `S = ${k}(${a} + ${a + (k - 1) * d}) / 2 = ${S}`], hint: 'Sum = n(first + last) / 2.' } },
  () => { const a = rand(15, 30), d = pick([2, 3]), k = rand(10, 25); return { key: `seat${a}${d}${k}`, q: `A gym has ${a} seats in the first row. Each row has ${d} more seats than the row in front of it. How many seats are in row ${k}?`, answer: a + (k - 1) * d, typed: true, wrong: [a + k * d, a * k, a + d * k - 2 * d], steps: [`a₁ = ${a}, d = ${d}`, `a${sub(k)} = ${a} + ${k - 1} × ${d} = ${a + (k - 1) * d}`], hint: 'Row 1 has no extra seats added, so row k has (k − 1) × d extra.' } },
  () => { const a = pick([2, 3, 5]), r = pick([2, 3]), k = rand(4, r === 2 ? 8 : 6); return { key: `txt${a}${r}${k}`, q: `On day 1, ${a} people share a barangay announcement by text. Each day, the number of people who receive it is ${r === 2 ? 'twice' : 'three times'} the day before. How many receive it on day ${k}?`, answer: a * r ** (k - 1), typed: true, wrong: [a * r ** k, a * r * k, a + r * (k - 1)], steps: [`Geometric: a₁ = ${a}, r = ${r}`, `a${sub(k)} = ${a} × ${r}^(${k - 1}) = ${a * r ** (k - 1)}`], hint: 'Multiplying by the same number each day makes a geometric sequence.' } },
  () => { const [h, f, k] = pick([[64, [1, 2], 3], [81, [2, 3], 3], [243, [1, 3], 2], [32, [1, 2], 4], [125, [2, 5], 2], [256, [3, 4], 2]] as [number, number[], number][]); const v = (h * f[0] ** k) / f[1] ** k; return { key: `ball${h}${f}${k}`, q: `A ball is dropped from ${h} cm. Each bounce reaches ${frac(f[0], f[1])} of the height before. How high does it go after bounce ${k}, in cm?`, answer: v, typed: true, wrong: [(h * f[0] ** (k + 1)) / f[1] ** (k + 1), (h * f[0] ** (k - 1)) / f[1] ** (k - 1), h - k * 10].filter(w => Number.isInteger(w) && w !== v), steps: [`Each bounce multiplies the height by ${frac(f[0], f[1])}.`, `${h} × (${frac(f[0], f[1])})^(${k}) = ${v}`], hint: 'Multiply by the fraction once for each bounce.' } },
  () => { const bot = rand(12, 25), top = rand(2, bot - 4), k = bot - top + 1, S = (k * (bot + top)) / 2; return { key: `logs${bot}${top}`, q: `Bamboo poles are stacked in rows. The bottom row has ${bot} poles, and each row above has one fewer. The top row has ${top}. How many poles are there in all?`, answer: S, typed: true, wrong: [bot + top, k * (bot + top), (bot * (bot + 1)) / 2], steps: [`Number of rows = ${bot} − ${top} + 1 = ${k}`, `S = ${k}(${bot} + ${top}) / 2 = ${S}`], hint: 'Count the rows first. Then Sum = rows × (bottom + top) / 2.' } },
  () => { const N = pick([40, 50, 60, 80, 100, 200]); return { key: `gauss${N}`, tag: ET, q: `What is 1 + 2 + 3 + … + ${N}?`, answer: (N * (N + 1)) / 2, typed: true, wrong: [N * (N + 1), (N * N) / 2, (N * (N - 1)) / 2], steps: ['Pair the first and last: 1 + ' + N + ' = ' + (N + 1) + ', 2 + ' + (N - 1) + ' = ' + (N + 1) + ', …', `There are ${N / 2} such pairs.`, `${N / 2} × ${N + 1} = ${(N * (N + 1)) / 2}`], hint: 'Sₙ = n(n + 1) / 2, or pair the numbers from both ends.' } },
  () => { const k = pick([10, 15, 20, 25, 30, 50]), last = 2 * k - 1; return { key: `odd${k}`, tag: ET, q: `What is the sum 1 + 3 + 5 + … + ${last}?`, answer: k * k, typed: true, wrong: [k * (k + 1), last * k, (last * (last + 1)) / 2], steps: [`There are ${k} odd numbers from 1 to ${last}. | ${last} = 2(${k}) − 1`, `S = ${k}(1 + ${last}) / 2 = ${k * k} | The sum of the first n odd numbers is n².`], hint: 'Count the terms first: the nth odd number is 2n − 1.' } },
]

// ---------- Polynomials ----------

const evalP = (cs: number[], x: number) => cs.reduce((acc, c) => acc * x + c, 0)
/** Synthetic division of cs by (x − a): quotient, remainder, and the middle row. */
function synth(cs: number[], a: number) {
  const bot: number[] = [], mid: number[] = []
  cs.forEach((c, i) => { if (i === 0) bot.push(c); else { mid.push(a * bot[i - 1]); bot.push(c + a * bot[i - 1]) } })
  return { q: bot.slice(0, -1), r: bot[bot.length - 1], mid, bot }
}
const divisor = (a: number) => (a >= 0 ? `x − ${a}` : `x + ${-a}`)

export const polynomials: Record<string, Gen> = {
  rem() {
    const deg = pick([2, 3, 3]), cs = [pick([1, 1, 2, -1]), ...Array.from({ length: deg }, () => rand(-7, 7))]
    const a = nz(-3, 3), R = evalP(cs, a)
    return {
      key: `r${cs}/${a}`, q: `What is the remainder when the polynomial is divided by ${divisor(a)}?`, show: `P(x) = ${poly(cs)}`, answer: R, typed: true, wrong: [evalP(cs, -a), cs[cs.length - 1], R + cs[0]],
      steps: [`By the remainder theorem, the remainder is P(${n(a)}). | Divide by x − a: the remainder is P(a).`, `P(${n(a)}) = ${cs.map((c, i) => `${i ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : ''}${abs(c)}${cs.length - 1 - i ? `${p(a)}${cs.length - 1 - i > 1 ? '^(' + (cs.length - 1 - i) + ')' : ''}` : ''}`).join('')}`, `= ${n(R)}`],
      hint: `Remainder theorem: put x = ${n(a)} (the number that makes ${divisor(a)} zero) into P(x).`,
    }
  },
  findk() {
    const a = nz(-3, 3), k = nz(-6, 6), b = nz(-6, 6), c = -(a ** 3 + k * a * a + b * a)
    const shown = `x³ + kx² ${sg(b)}x${c ? ' ' + sg(c) : ''}`.replace(/ \+ 1x/, ' + x').replace(/ − 1x/, ' − x')
    return { key: `k${a},${k},${b}`, tag: ET, q: `For what value of k is ${divisor(a)} a factor?`, show: shown, answer: k, typed: true, wrong: [-k, k + 1, (a ** 3 + b * a + c) / a].filter(w => Number.isInteger(w) && w !== k), steps: [`${divisor(a)} is a factor when P(${n(a)}) = 0. | Factor theorem.`, `(${n(a)})³ + k(${n(a)})² ${sg(b)}(${n(a)})${c ? ' ' + sg(c) : ''} = 0`, `${n(a ** 3)} + ${a * a === 1 ? '' : a * a}k ${sg(b * a)}${c ? ' ' + sg(c) : ''} = 0`, ...(a * a === 1 ? [] : [`${a * a}k = ${n(-(a ** 3 + b * a + c))}`]), `k = ${n(k)}`], hint: `Factor theorem: P(${n(a)}) must be 0. Solve for k.` }
  },
  quot() {
    const a = nz(-3, 3), q = [pick([1, 1, 2]), rand(-5, 5), rand(-6, 6)], r = Math.random() < 0.3 ? 0 : nz(-8, 8)
    const cs = [q[0], q[1] - a * q[0], q[2] - a * q[1], r - a * q[2]]
    const s = synth(cs, a), w = synth(cs, -a)
    const fmt = (qq: number[], rr: number) => `${poly(qq)}, remainder ${n(rr)}`
    const ans = fmt(s.q, s.r)
    return {
      key: `q${cs}/${a}`, q: `Divide by ${divisor(a)}. What are the quotient and the remainder?`, show: `(${poly(cs)}) ÷ (${divisor(a)})`, answer: ans, wrong: [fmt(w.q, w.r), fmt(s.q, -s.r === s.r ? s.r + 1 : -s.r), fmt([s.q[0], -s.q[1], s.q[2]], s.r), fmt([s.q[0], s.q[1], -s.q[2]], s.r)],
      fig: { t: 'synth', a, top: cs, mid: s.mid, bot: s.bot },
      steps: [`Synthetic division by ${n(a)} | Use the number that makes ${divisor(a)} zero.`, `Bring down ${n(cs[0])}. Multiply by ${n(a)}, add to the next coefficient, and repeat.`, `Bottom row: ${s.bot.map(n).join(', ')}`, `Quotient: ${poly(s.q)}. Remainder: ${n(s.r)}. | The last number is the remainder; the others are the quotient, one degree lower.`],
      hint: `Use ${n(a)} in synthetic division, not ${n(-a)}.`,
    }
  },
  which() {
    const rs = shuffle([nz(-4, 4), nz(-4, 4), nz(-5, 5)])
    if (new Set(rs).size < 3) return polynomials.which([])
    const cs = [1, -(rs[0] + rs[1] + rs[2]), rs[0] * rs[1] + rs[0] * rs[2] + rs[1] * rs[2], -(rs[0] * rs[1] * rs[2])]
    const bad = [-rs[0], -rs[1], -rs[2], rs[0] + 1, rs[1] - 1, 1, -1, 2, -2, 3, -3, 6, -6].filter(t => t !== 0 && evalP(cs, t) !== 0)
    return { key: `w${cs}`, q: 'Which is a factor of P(x)?', show: `P(x) = ${poly(cs)}`, answer: divisor(rs[0]), wrong: [...new Set(bad)].slice(0, 5).map(divisor), steps: [`(x − a) is a factor exactly when P(a) = 0. | Factor theorem.`, `P(${n(rs[0])}) = 0 ✓`, `So ${divisor(rs[0])} is a factor. (Check a wrong choice: it gives a remainder that is not 0.)`], hint: 'Test each choice: x − a is a factor when P(a) = 0.' }
  },
  power() {
    const N = pick([10, 25, 50, 99, 100, 101, 51]), c = nz(-5, 6), plus = Math.random() < 0.6
    const a = plus ? -1 : 1
    const R = a ** N + c
    return { key: `pw${N}${c}${plus}`, tag: ET, q: `What is the remainder when ${pow('x', N)} ${sg(c)} is divided by ${plus ? 'x + 1' : 'x − 1'}?`, answer: R, typed: true, wrong: [(-a) ** N + c, c, R === 0 ? 2 : 0, 1 + c].filter(w => w !== R), steps: [`Remainder = P(${n(a)}) | Remainder theorem: no long division needed.`, `= ${p(a)}${pow('', N)} ${sg(c)}`, `= ${n(a ** N)} ${sg(c)} = ${n(R)} | ${a < 0 ? `${N} is ${N % 2 ? 'odd' : 'even'}, so (−1) to that power is ${n(a ** N)}.` : '1 to any power is 1.'}`], hint: `Put x = ${n(a)}. (−1) to an even power is 1, to an odd power is −1.` }
  },
}

// ---------- Circles ----------

export const circles: Record<string, Gen> = {
  inscribed() {
    const m = 2 * rand(20, 100), al = rand(-60, 40)
    const back = Math.random() < 0.4
    const fig: Fig = { t: 'circ', pts: [{ a: al, l: 'A' }, { a: al + m, l: 'B' }, { a: al + m + (360 - m) / 2, l: 'C' }], segs: [['C', 'A'], ['C', 'B']], arcs: [{ from: 'A', to: 'B', l: back ? '?' : `${m}°` }], marks: [{ at: 'C', to: ['A', 'B'], l: back ? `${m / 2}°` : '?' }] }
    return back
      ? { key: `ib${m}`, q: `Inscribed angle ACB measures ${m / 2}°. What is the measure of arc AB, in degrees?`, fig, figAll: true, answer: m, typed: true, wrong: [m / 2, 180 - m / 2, 360 - m], steps: ['An inscribed angle is half its intercepted arc.', `Arc AB = 2 × ${m / 2}° = ${m}°`], hint: 'The arc is twice the inscribed angle.' }
      : { key: `i${m}`, q: `Arc AB measures ${m}°. What is the measure of inscribed angle ACB, in degrees?`, fig, figAll: true, answer: m / 2, typed: true, wrong: [m, 2 * m, 180 - m / 2].filter(w => w < 360), steps: ['An inscribed angle is half its intercepted arc. | The vertex C is on the circle.', `∠ACB = ${m}° ÷ 2 = ${m / 2}°`], hint: 'An inscribed angle (vertex on the circle) is half the arc it cuts off.' }
  },
  central() {
    const m = 2 * rand(20, 80), al = rand(-40, 60), kind = rand(0, 2)
    const pts = [{ a: al, l: 'A' }, { a: al + m, l: 'B' }, { a: al + m + (360 - m) / 2, l: 'C' }]
    if (kind === 0) return { key: `c${m}`, q: `Central angle AOB measures ${m}°. What is inscribed angle ACB, in degrees?`, fig: { t: 'circ', pts, segs: [['O', 'A'], ['O', 'B'], ['C', 'A'], ['C', 'B']], marks: [{ at: 'O', to: ['A', 'B'], l: `${m}°` }, { at: 'C', to: ['A', 'B'], l: '?' }] }, figAll: true, answer: m / 2, typed: true, wrong: [m, 2 * m, 180 - m], steps: ['A central angle equals its arc: arc AB = ' + m + '°.', 'The inscribed angle ACB cuts off the same arc, so it is half: ' + m / 2 + '°.'], hint: 'Central angle = arc. Inscribed angle = half the arc.' }
    if (kind === 1) return { key: `cm${m}`, q: `Central angle AOB measures ${m}°. What is the measure of the major arc ACB, in degrees?`, fig: { t: 'circ', pts, segs: [['O', 'A'], ['O', 'B']], marks: [{ at: 'O', to: ['A', 'B'], l: `${m}°` }] }, figAll: true, answer: 360 - m, typed: true, wrong: [180 - m, m, 2 * m], steps: [`Minor arc AB = ${m}° | It equals the central angle.`, `Major arc = 360° − ${m}° = ${360 - m}° | A full circle is 360°.`], hint: 'The whole circle is 360°.' }
    return { key: `ca${m}`, q: `Arc AB measures ${m}°. What is central angle AOB, in degrees?`, fig: { t: 'circ', pts: pts.slice(0, 2), segs: [['O', 'A'], ['O', 'B']], arcs: [{ from: 'A', to: 'B', l: `${m}°` }], marks: [{ at: 'O', to: ['A', 'B'], l: '?' }] }, figAll: true, answer: m, typed: true, wrong: [m / 2, 2 * m, 360 - m], steps: ['A central angle has the same measure as its arc.', `∠AOB = ${m}°`], hint: 'Central angle (vertex at the centre) = its arc.' }
  },
  semi() {
    const th = rand(18, 72)
    return {
      key: `sm${th}`, q: `AB is a diameter. Angle CAB is ${th}°. What is angle ABC, in degrees?`,
      fig: { t: 'circ', pts: [{ a: 180, l: 'A' }, { a: 0, l: 'B' }, { a: 2 * th, l: 'C' }], segs: [['A', 'B'], ['A', 'C'], ['C', 'B']], marks: [{ at: 'A', to: ['B', 'C'], l: `${th}°` }, { at: 'B', to: ['A', 'C'], l: '?' }, { at: 'C', to: ['A', 'B'], l: '', right: true }] },
      figAll: true, answer: 90 - th, typed: true, wrong: [180 - th, th, 2 * th], steps: ['∠ACB = 90° | An angle inscribed in a semicircle is a right angle.', `∠ABC = 180° − 90° − ${th}° | The angles of a triangle add to 180°.`, `= ${90 - th}°`], hint: 'The angle at C, standing on the diameter, is 90°.',
    }
  },
  cyclic() {
    for (;;) {
      const arcs = [rand(25, 110), rand(25, 110), rand(25, 110)].map(x => 2 * x)
      const last = 360 - arcs.reduce((s, x) => s + x, 0)
      if (last < 50 || last > 220) continue
      const all = [...arcs, last], A = (all[1] + all[2]) / 2, C = 180 - A
      let acc = rand(0, 60)
      const pts = ['A', 'B', 'C', 'D'].map((l, i) => { const o = { a: acc, l }; acc += all[i]; return o })
      return { key: `cq${all}`, q: `ABCD is inscribed in the circle. Angle A is ${A}°. What is angle C, in degrees?`, fig: { t: 'circ', pts, segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], marks: [{ at: 'A', to: ['B', 'D'], l: `${A}°` }, { at: 'C', to: ['B', 'D'], l: '?' }] }, figAll: true, answer: C, typed: true, wrong: [A, 360 - A, 90 - A > 0 ? 90 - A : A / 2], steps: ['Opposite angles of a quadrilateral inscribed in a circle add to 180°.', `∠C = 180° − ${A}° = ${C}°`], hint: 'A and C are opposite corners. In a circle they add to 180°.' }
    }
  },
  tangent() {
    const b = rand(25, 60), t = rand(200, 320), L = 1 / Math.tan((b * Math.PI) / 180)
    const d = Math.sqrt(1 + L * L), aP = t + (Math.atan(L) * 180) / Math.PI
    return {
      key: `tg${b}`, q: `PT is tangent to circle O at T. Angle OPT is ${b}°. What is angle POT, in degrees?`,
      fig: { t: 'circ', pts: [{ a: t, l: 'T' }], center: 'O', ext: { l: 'P', a: aP, d }, segs: [['O', 'T'], ['T', 'P'], ['O', 'P']], marks: [{ at: 'P', to: ['O', 'T'], l: `${b}°` }, { at: 'O', to: ['P', 'T'], l: '?' }, { at: 'T', to: ['O', 'P'], l: '', right: true }] },
      figAll: true, answer: 90 - b, typed: true, wrong: [180 - b, b, 2 * b], steps: ['OT ⊥ PT, so ∠OTP = 90° | A tangent is perpendicular to the radius at the point of contact.', `∠POT = 180° − 90° − ${b}° = ${90 - b}°`], hint: 'The radius to the point of tangency makes a right angle with the tangent.',
    }
  },
  chords() {
    const a = rand(2, 9), b = rand(2, 9), P = a * b
    const ds = Array.from({ length: P }, (_, i) => i + 1).filter(x => P % x === 0 && x !== a && x !== b && x > 1 && x < P)
    if (!ds.length) return circles.chords([])
    const c = pick(ds), d = P / c, ask = rand(0, 3)
    const vals = [a, b, c, d], lab = vals.map((v, i) => (i === ask ? '?' : String(v)))
    const tw = rand(-15, 15)
    return {
      key: `ch${vals}${ask}`, q: 'Chords AB and CD meet at E. Find the length marked ?. (Not drawn to scale.)',
      fig: { t: 'circ', pts: [{ a: 160 + tw, l: 'A' }, { a: -20 + tw, l: 'B' }, { a: 40 - tw, l: 'C' }, { a: 225 - tw, l: 'D' }], segs: [['A', 'B'], ['C', 'D']], cross: ['A', 'B', 'C', 'D'], lens: [{ from: 'A', to: 'E', l: lab[0] }, { from: 'E', to: 'B', l: lab[1] }, { from: 'C', to: 'E', l: lab[2] }, { from: 'E', to: 'D', l: lab[3] }] },
      figAll: true, answer: vals[ask], typed: true, wrong: [vals[ask ^ 1] + 1, (vals[(ask + 2) % 4] + vals[((ask + 2) % 4) ^ 1]) - vals[ask ^ 1], vals[ask] + 2].filter(w => w > 0 && w !== vals[ask]),
      steps: ['AE × EB = CE × ED | Intersecting chords: the products of the parts are equal.', `${lab[0]} × ${lab[1]} = ${lab[2]} × ${lab[3]}`, `? = ${P} ÷ ${vals[ask ^ 1]} = ${vals[ask]}`], hint: 'Multiply the two parts of each chord. The products are equal.',
    }
  },
  arclen() {
    const area = Math.random() < 0.35
    for (;;) {
      const th = pick([30, 45, 60, 90, 120, 135, 150, 180, 240, 270]), r = rand(2, 12)
      const num = area ? th * r * r : th * 2 * r
      if (num % 360) continue
      const k = num / 360
      const piS = (v: number) => (v === 1 ? 'π' : `${v}π`)
      const other = area ? (th * 2 * r) / 360 : (th * r * r) / 360
      return {
        key: `al${area}${th}${r}`, q: area ? `A sector has a central angle of ${th}° and radius ${r} cm. What is its area, in cm²?` : `An arc has a central angle of ${th}° in a circle of radius ${r} cm. What is its length, in cm?`, answer: piS(k),
        wrong: [Number.isInteger(other) ? piS(other) : piS(k * 3), piS(area ? r * r : 2 * r), piS(k * 2), piS(k + 1), piS(k + 2), ...(k % 2 === 0 ? [piS(k / 2)] : [])],
        steps: area ? [`Area of the whole circle = πr² = ${r * r}π`, `The sector is ${th}/360 = ${frac(th, 360)} of the circle.`, `${frac(th, 360)} × ${r * r}π = ${piS(k)} cm²`] : [`Circumference = 2πr = ${2 * r}π`, `The arc is ${th}/360 = ${frac(th, 360)} of the circle.`, `${frac(th, 360)} × ${2 * r}π = ${piS(k)} cm`],
        hint: area ? 'Sector area = (angle/360) × πr².' : 'Arc length = (angle/360) × 2πr.',
      }
    }
  },
}

// ---------- Coordinate geometry ----------

const TRIP = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [12, 5, 13], [9, 12, 15], [0, 7, 7], [6, 0, 6]]
const sq = (h: number, v: string) => (h === 0 ? `${v}²` : `(${v} ${h > 0 ? '−' : '+'} ${abs(h)})²`)
const circleEq = (h: number, k: number, rr: number) => `${sq(h, 'x')} + ${sq(k, 'y')} = ${rr}`

export const coord: Record<string, Gen> = {
  dist() {
    const [dx, dy, d] = pick(TRIP), x1 = rand(-6, 4), y1 = rand(-6, 4), sx = pick([1, -1]), sy = pick([1, -1])
    const x2 = x1 + sx * dx, y2 = y1 + sy * dy
    return { key: `d${x1},${y1},${x2},${y2}`, q: `Find the distance between (${n(x1)}, ${n(y1)}) and (${n(x2)}, ${n(y2)}).`, fig: { t: 'plane', lo: -12, hi: 12, pts: [{ x: x1, y: y1 }, { x: x2, y: y2 }], segs: [[x1, y1, x2, y2]], legs: [x1, y1, x2, y2] }, answer: d, typed: true, wrong: [dx + dy, dx * dx + dy * dy, abs(dx - dy) || d + 1], steps: ['d = √((x₂ − x₁)² + (y₂ − y₁)²) | Pythagoras on the grid.', `= √(${p(x2 - x1)}² + ${p(y2 - y1)}²)`, `= √(${dx * dx} + ${dy * dy}) = √${d * d}`, `= ${d}`], hint: 'Square the change in x and the change in y, add, then take the square root.' }
  },
  dist2() {
    const dx = rand(1, 6), dy = rand(1, 6), s2 = dx * dx + dy * dy
    const [c, r] = simp(s2)
    if (r === 1) return coord.dist2([])
    const x1 = rand(-5, 3), y1 = rand(-5, 3), x2 = x1 + dx * pick([1, -1]), y2 = y1 + dy * pick([1, -1])
    return { key: `d2${x1},${y1},${x2},${y2}`, q: `Find the exact distance between (${n(x1)}, ${n(y1)}) and (${n(x2)}, ${n(y2)}).`, answer: rad(c, r), wrong: [String(dx + dy), `√${dx + dy}`, rad(c + 1, r), `√${abs(dx * dx - dy * dy) || s2 + 1}`, `${s2}`].filter(w => w !== rad(c, r)), steps: [`d = √(${dx}² + ${dy}²) | The changes in x and y.`, `= √${s2}`, ...(c > 1 ? [`= ${rad(c, r)} | Simplify: ${s2} = ${c * c} × ${r}.`] : [])], hint: 'd = √(Δx² + Δy²). Leave it as a simplified square root.' }
  },
  mid() {
    const x1 = rand(-8, 8), y1 = rand(-8, 8), x2 = x1 + 2 * nz(-5, 5), y2 = y1 + 2 * nz(-5, 5)
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
    return { key: `m${x1},${y1},${x2},${y2}`, q: `What is the midpoint of the segment from (${n(x1)}, ${n(y1)}) to (${n(x2)}, ${n(y2)})?`, fig: { t: 'plane', lo: -10, hi: 10, pts: [{ x: x1, y: y1, l: 'A' }, { x: x2, y: y2, l: 'B' }], segs: [[x1, y1, x2, y2]] }, answer: pt(mx, my), wrong: [pt((x2 - x1) / 2, (y2 - y1) / 2), pt(my, mx), pt(x1 + x2, y1 + y2), pt(-mx, my)].filter(w => w !== pt(mx, my)), steps: ['M = ((x₁ + x₂)/2, (y₁ + y₂)/2) | Average the x values, and the y values.', `x: (${n(x1)} + ${p(x2)}) / 2 = ${n(mx)}`, `y: (${n(y1)} + ${p(y2)}) / 2 = ${n(my)}`, `M = ${pt(mx, my)}`], hint: 'Add the two x values and halve; do the same for y.' }
  },
  end() {
    const x1 = rand(-6, 6), y1 = rand(-6, 6), mx = rand(-5, 5), my = rand(-5, 5)
    const x2 = 2 * mx - x1, y2 = 2 * my - y1
    if (x1 === mx && y1 === my) return coord.end([])
    return { key: `e${x1},${y1},${mx},${my}`, tag: ET, q: `M${pt(mx, my)} is the midpoint of AB, and A is ${pt(x1, y1)}. What is B?`, answer: pt(x2, y2), wrong: [pt((x1 + mx) / 2, (y1 + my) / 2).includes('.') ? pt(mx - x1, my - y1) : pt((x1 + mx) / 2, (y1 + my) / 2), pt(x1 + mx, y1 + my), pt(2 * x1 - mx, 2 * y1 - my), pt(mx - x1, my - y1)].filter(w => w !== pt(x2, y2)), steps: ['From A to M, then the same step again from M to B.', `Step in x: ${n(mx)} − ${p(x1)} = ${n(mx - x1)}; in y: ${n(my)} − ${p(y1)} = ${n(my - y1)}`, `B = (${n(mx)} ${sg(mx - x1)}, ${n(my)} ${sg(my - y1)}) = ${pt(x2, y2)}`], hint: 'B = (2 × Mx − Ax, 2 × My − Ay). The midpoint is halfway, so take the same step again.' }
  },
  ceq() {
    const h = rand(-6, 6), k = rand(-6, 6), r = rand(2, 9)
    const ans = circleEq(h, k, r * r)
    return { key: `ce${h},${k},${r}`, q: `Which is the equation of the circle with centre ${pt(h, k)} and radius ${r}?`, answer: ans, wrong: [circleEq(-h, -k, r * r), circleEq(h, k, r), circleEq(-h, k, r * r), circleEq(h, -k, r * r), circleEq(-h, -k, r)].filter(w => w !== ans), steps: ['(x − h)² + (y − k)² = r² | Centre (h, k), radius r.', `(x − ${p(h)})² + (y − ${p(k)})² = ${r}²`, ans], hint: 'The signs in the brackets are opposite to the centre. The right side is r², not r.' }
  },
  cread() {
    const h = rand(-6, 6), k = rand(-6, 6), r = rand(2, 9)
    const eq = circleEq(h, k, r * r)
    if (Math.random() < 0.5) return { key: `cc${h},${k},${r}`, q: 'What is the centre of the circle?', show: eq, fig: { t: 'plane', lo: -16, hi: 16, circ: { h, k, r }, pts: [{ x: h, y: k }] }, answer: pt(h, k), wrong: [pt(-h, -k), pt(-h, k), pt(h, -k), pt(k, h)].filter(w => w !== pt(h, k)), steps: ['(x − h)² + (y − k)² = r²', `x ${h > 0 ? '−' : '+'} ${abs(h)} means h = ${n(h)}; y ${k > 0 ? '−' : '+'} ${abs(k)} means k = ${n(k)}.`.replace('x + 0 means h = 0', 'x² means h = 0').replace('y + 0 means k = 0', 'y² means k = 0'), `Centre ${pt(h, k)}`], hint: 'Change the signs of the numbers in the brackets.' }
    return { key: `cr${h},${k},${r}`, q: 'What is the radius of the circle?', show: eq, answer: r, typed: true, wrong: [r * r, r * r / 2, 2 * r].filter(Number.isInteger), steps: [`r² = ${r * r}`, `r = √${r * r} = ${r}`], hint: 'The number on the right is r². Take its square root.' }
  },
  cgen() {
    const h = nz(-6, 6), k = nz(-6, 6), r = rand(2, 9), F = h * h + k * k - r * r
    const eq = `x² + y² ${sg(-2 * h)}x ${sg(-2 * k)}y${F ? ' ' + sg(F) : ''} = 0`
    return { key: `cg${h},${k},${r}`, tag: ET, q: 'What is the radius of this circle?', show: eq, answer: r, typed: true, wrong: [Math.sqrt(abs(F)), r * r, h * h + k * k].filter(w => Number.isInteger(w) && w !== r), steps: ['Complete the square for x and for y.', `(x² ${sg(-2 * h)}x + ${h * h}) + (y² ${sg(-2 * k)}y + ${k * k}) = ${n(-F)} + ${h * h} + ${k * k} | Add the same to both sides.`, `${sq(h, 'x')} + ${sq(k, 'y')} = ${r * r}`, `r = √${r * r} = ${r}`], hint: 'Complete the square: half of the x-coefficient, squared, and the same for y.' }
  },
  perp() {
    const m = pick([2, 3, -2, -3, 4, -4, '1/2', '-1/3', '2/3', '-3/4', '3/2'])
    const [a, b] = typeof m === 'number' ? [m, 1] : m.split('/').map(Number)
    const perp = Math.random() < 0.65
    const ans = perp ? frac(-b, a) : frac(a, b)
    const c = nz(-6, 6)
    const eq = `y = ${b === 1 ? (a === 1 ? '' : a === -1 ? '−' : n(a)) : frac(a, b)}x ${sg(c)}`
    return { key: `pp${a}/${b}${perp}${c}`, q: `What is the slope of a line ${perp ? 'perpendicular' : 'parallel'} to this line?`, show: eq, answer: ans, wrong: [frac(a, b), frac(-a, b), frac(b, a), frac(-b, a), n(c)].filter(w => w !== ans), steps: [`The slope of the line is ${frac(a, b)}.`, perp ? `Perpendicular slopes multiply to −1: the negative reciprocal of ${frac(a, b)} is ${ans}.` : 'Parallel lines have the same slope.', `Answer: ${ans}`], hint: perp ? 'Flip the fraction and change the sign.' : 'Parallel lines have equal slopes.' }
  },
  onc() {
    const r = pick([5, 10, 13, 15, 17, 25])
    const pts: Record<number, number[][]> = { 5: [[3, 4], [4, 3]], 10: [[6, 8], [8, 6]], 13: [[5, 12], [12, 5]], 15: [[9, 12], [12, 9]], 17: [[8, 15], [15, 8]], 25: [[7, 24], [24, 7], [15, 20], [20, 15]] }
    const [x, y] = pick(pts[r]).map(v => v * pick([1, -1]))
    const ans = pt(x, y)
    return { key: `on${r}${x}${y}`, tag: ET, q: `Which point lies on the circle x² + y² = ${r * r}?`, answer: ans, wrong: shuffle([pt(x + 1, y), pt(r - 1, 1), pt(x, y - 1), pt(abs(x) + abs(y), 0)].filter(w => w !== ans)), steps: [`Check ${ans}: ${p(x)}² + ${p(y)}² = ${x * x} + ${y * y} = ${r * r} ✓`, 'The other points give a different total, so they are not on the circle.'], hint: 'Put each point into x² + y² and see which gives ' + r * r + '.' }
  },
}

// ---------- Permutations and combinations ----------

const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1))
const P = (a: number, b: number) => fact(a) / fact(a - b)
const C = (a: number, b: number) => P(a, b) / fact(b)
const WORDS = [['ATIS', 24, 'all 4 letters different'], ['SAGING', 360, 'G appears twice'], ['PAPAYA', 60, 'P appears twice, A three times'], ['BAYABAS', 420, 'B twice, A three times'], ['MANGGA', 180, 'A twice, G twice'], ['KASOY', 120, 'all 5 letters different'], ['PAKWAN', 360, 'A twice'], ['BUKO', 24, 'all 4 letters different'], ['LANSONES', 10080, 'N twice, S twice'], ['MAMA', 6, 'M twice, A twice'], ['BAHAY', 60, 'A twice'], ['KALAMAY', 840, 'A three times']] as [string, number, string][]

export const counting: Record<string, Gen> = {
  perm(names) {
    const t = pick([
      () => { const k = rand(5, 12); return { k, r: 3, q: `A club of ${k} members elects a president, a vice president and a secretary. In how many ways can this be done?`, why: 'The positions are different, so order matters.' } },
      () => { const k = rand(5, 10); return { k, r: 3, q: `${k} runners are in an intramurals race. In how many ways can first, second and third place be awarded?`, why: 'First, second and third are different: order matters.' } },
      () => { const k = rand(4, 8), r = rand(2, Math.min(4, k)); return { k, r, q: `${pick(names)} has ${k} different books and puts ${r} of them in a row on a shelf. How many arrangements are possible?`, why: 'A different order is a different arrangement.' } },
      () => { const k = rand(5, 9); return { k, r: 2, q: `A group of ${k} learners chooses a leader and a secretary for a science project. In how many ways can this be done?`, why: 'Leader and secretary are different roles: order matters.' } },
      () => { const k = 10, r = rand(3, 4); return { k, r, q: `How many ${r}-digit PIN codes have no repeated digit (digits 0 to 9)?`, why: 'Order matters in a code, and no digit repeats.' } },
    ])()
    const ans = P(t.k, t.r)
    return { key: 'p' + t.q, q: t.q, answer: ans, typed: true, wrong: [C(t.k, t.r), t.k ** t.r, t.k * t.r], steps: [t.why, `P(${t.k}, ${t.r}) = ${t.k}!/(${t.k} − ${t.r})! = ${Array.from({ length: t.r }, (_, i) => t.k - i).join(' × ')}`, `= ${ans}`], hint: 'Order matters: permutation. Multiply the choices for each place, one fewer each time.' }
  },
  comb(names) {
    const t = pick([
      () => { const k = rand(6, 12), r = rand(2, 4); return { k, r, q: `A committee of ${r} is chosen from ${k} learners. How many different committees are possible?` } },
      () => { const k = rand(6, 10), r = rand(3, 4); return { k, r, q: `For the fiesta, ${pick(names)}'s family will cook ${r} of ${k} favourite dishes. How many choices of dishes are possible?` } },
      () => { const k = rand(6, 9), r = 3; return { k, r, q: `A halo-halo stall has ${k} toppings. A customer picks any ${r} different toppings. How many topping choices are there?` } },
      () => { const k = rand(8, 14), r = 5; return { k, r, q: `A coach chooses 5 players to start a basketball game from ${k} players. How many ways are there?` } },
    ])()
    const ans = C(t.k, t.r)
    return { key: 'c' + t.q, q: t.q, answer: ans, typed: true, wrong: [P(t.k, t.r), t.k * t.r, C(t.k, t.r - 1)], steps: ['Order does not matter: the same group is the same choice.', `C(${t.k}, ${t.r}) = ${t.k}! / (${t.r}! × ${t.k - t.r}!)`, `= (${Array.from({ length: t.r }, (_, i) => t.k - i).join(' × ')}) / (${Array.from({ length: t.r }, (_, i) => t.r - i).join(' × ')})`, `= ${P(t.k, t.r)} / ${fact(t.r)} = ${ans}`], hint: 'A group, not an order: combination. Divide the permutations by r!.' }
  },
  fact() {
    const a = rand(5, 10), b = rand(a - 3, a - 1), comb = Math.random() < 0.3
    if (comb) { const r = rand(2, 3); return { key: `fc${a}${r}`, q: 'Find the value.', show: `${a}! / (${r}! × ${a - r}!)`, answer: C(a, r), typed: true, wrong: [P(a, r), a * r, C(a, r) * 2], steps: [`${a}!/${a - r}! = ${Array.from({ length: r }, (_, i) => a - i).join(' × ')} = ${P(a, r)} | Cancel ${a - r}!.`, `${P(a, r)} ÷ ${r}! = ${P(a, r)} ÷ ${fact(r)} = ${C(a, r)}`], hint: 'Cancel the bigger factorial on the bottom first.' } }
    return { key: `f${a}${b}`, q: 'Find the value.', show: `${a}! / ${b}!`, answer: P(a, a - b), typed: true, wrong: [fact(a - b), a * b, a - b].filter(w => w !== P(a, a - b)), steps: [`${a}! = ${Array.from({ length: a - b }, (_, i) => a - i).join(' × ')} × ${b}! | Write ${a}! so that ${b}! appears.`, `${b}! cancels: ${Array.from({ length: a - b }, (_, i) => a - i).join(' × ')} = ${P(a, a - b)}`], hint: `${a}! ÷ ${b}! is not (${a} ÷ ${b})!. Write out ${a}! and cancel.` }
  },
  circ() {
    const k = rand(4, 8)
    return { key: `ci${k}`, q: `In how many ways can ${k} people sit around a round table? (Turning everyone around the table gives the same seating.)`, answer: fact(k - 1), typed: true, wrong: [fact(k), fact(k - 2), k * (k - 1)].filter(w => w !== fact(k - 1)), steps: ['Fix one person\'s seat: turning the table does not make a new seating.', `Arrange the other ${k - 1}: (${k} − 1)! = ${k - 1}!`, `= ${fact(k - 1)}`], hint: 'Around a circle: (n − 1)!.' }
  },
  letters() {
    const [w, v, why] = pick(WORDS)
    return { key: `l${w}`, q: `How many different arrangements can be made from all the letters of the word ${w}?`, answer: v, typed: true, wrong: [fact(w.length), fact(w.length) / 2, v * 2].filter(x => x !== v), steps: [`${w} has ${w.length} letters: ${why}.`, `${w.length}! = ${fact(w.length)}`, `Divide by the factorial of each repeat count | Swapping two identical letters makes no new word.`, `= ${v}`], hint: 'n! divided by the factorial of each repeated letter count.' }
  },
  pairs() {
    const t = pick([
      () => { const k = rand(5, 25); return { a: C(k, 2), q: `${k} people at a reunion each shake hands once with every other person. How many handshakes are there?`, s: [`Each handshake is a pair of people: C(${k}, 2).`, `= ${k} × ${k - 1} / 2 = ${C(k, 2)}`], w: [k * (k - 1), k * 2, C(k, 2) + k] } },
      () => { const k = rand(5, 12); return { a: (k * (k - 3)) / 2, q: `How many diagonals does a polygon with ${k} sides have?`, s: [`Pairs of corners: C(${k}, 2) = ${C(k, 2)}`, `Take away the ${k} sides: ${C(k, 2)} − ${k} = ${(k * (k - 3)) / 2}`], w: [C(k, 2), k * (k - 3), k - 3] } },
      () => { const k = rand(5, 12); return { a: C(k, 2), q: `${k} points lie on a circle. How many different chords can be drawn joining two of them?`, s: [`A chord is a pair of points: C(${k}, 2).`, `= ${k} × ${k - 1} / 2 = ${C(k, 2)}`], w: [k * (k - 1), C(k, 3), k] } },
      () => { const k = rand(4, 8); return { a: k * (k - 1), q: `In a league, each of ${k} barangay teams plays every other team twice, once at home and once away. How many games are played?`, s: [`Pairs of teams: C(${k}, 2) = ${C(k, 2)}`, `Each pair plays twice: ${2 * C(k, 2)}`], w: [C(k, 2), k * k, 2 * k] } },
    ])()
    return { key: 'pr' + t.q, tag: ET, q: t.q, answer: t.a, typed: true, wrong: t.w, steps: t.s, hint: 'Count pairs: n(n − 1)/2. Then adjust for what the question asks.' }
  },
  fcp() {
    const t = pick([
      () => ({ a: 60, q: 'How many 3-digit numbers can be made from the digits 1, 2, 3, 4, 5 if no digit is repeated?', s: ['Hundreds: 5 choices, tens: 4, ones: 3.', '5 × 4 × 3 = 60'], w: [125, 10, 15] }),
      () => ({ a: 125, q: 'How many 3-digit numbers can be made from the digits 1, 2, 3, 4, 5 if digits may repeat?', s: ['Each place: 5 choices.', '5 × 5 × 5 = 125'], w: [60, 15, 10] }),
      () => ({ a: 60, q: 'How many even 3-digit numbers can be made from the digits 1 to 6 with no repeated digit?', s: ['Ones digit first (it must be even): 2, 4 or 6, so 3 choices.', 'Then hundreds: 5 choices, tens: 4.', '3 × 5 × 4 = 60'], w: [120, 108, 30] }),
      () => ({ a: 900, q: 'How many 3-digit whole numbers are there (100 to 999)?', s: ['Hundreds digit: 1 to 9, so 9 choices; tens and ones: 10 each.', '9 × 10 × 10 = 900'], w: [999, 1000, 899] }),
      () => ({ a: 48, q: 'A school uniform comes in 4 polo shirts, 3 pairs of pants and 4 pairs of shoes. How many different outfits are there?', s: ['Multiply the choices at each step.', '4 × 3 × 4 = 48'], w: [11, 24, 12] }),
      () => ({ a: 24, q: 'In how many ways can 4 friends line up for a jeepney?', s: ['First place: 4 choices, then 3, 2, 1.', '4! = 24'], w: [16, 4, 12] }),
    ])()
    return { key: 'fc' + t.q, tag: ET, q: t.q, answer: t.a, typed: true, wrong: t.w, steps: t.s, hint: 'Count the choices for each place and multiply. Fill the place with a rule first.' }
  },
}

export const G10 = { sequences, polynomials, circles, coord, counting }
