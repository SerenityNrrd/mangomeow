// Grade 7 generators: integers and rational numbers, algebraic expressions, linear equations, linear
// inequalities, lines and angles, mean, median and mode. Each makes one problem with its worked solution.
import { clean, frac, gcd, n, nz, p, pick, poly, rand, shuffle, terms, type Gen, type Prob } from './kit'
import type { Fig } from './fig'

const abs = Math.abs

// ---------- Integers and rational numbers ----------

function addSteps(a: number, b: number): string[] {
  const s = a + b
  if (a === 0 || b === 0) return [`${n(a)} + ${p(b)} = ${n(s)}`]
  if ((a < 0) === (b < 0)) return [`${n(a)} + ${p(b)} | Same signs: add the distances from 0, ${abs(a)} + ${abs(b)} = ${abs(s)}.`, `= ${n(s)} | Keep the sign they share.`]
  const big = abs(a) > abs(b) ? a : b
  return [`${n(a)} + ${p(b)} | Different signs: subtract the distances, ${Math.max(abs(a), abs(b))} − ${Math.min(abs(a), abs(b))} = ${abs(s)}.`, `= ${n(s)} | ${s === 0 ? 'Opposites add to 0.' : `Keep the sign of ${n(big)}, the number farther from 0.`}`]
}
const lineFor = (a: number, s: number): Fig => ({ t: 'nl', min: Math.min(0, a, s) - 1, max: Math.max(0, a, s) + 1, pts: [{ x: a, l: 'start' }], jumps: [{ from: a, to: s }] })

interface Rat { s: string; v: number }
const RATS: Rat[] = [
  ...[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4].map(v => ({ s: n(v), v })),
  { s: '−1/2', v: -0.5 }, { s: '1/2', v: 0.5 }, { s: '−3/4', v: -0.75 }, { s: '3/4', v: 0.75 }, { s: '−1/3', v: -1 / 3 }, { s: '2/3', v: 2 / 3 },
  { s: '−5/4', v: -1.25 }, { s: '5/4', v: 1.25 }, { s: '−2/3', v: -2 / 3 }, { s: '−7/2', v: -3.5 },
  { s: '0.25', v: 0.25 }, { s: '−0.6', v: -0.6 }, { s: '1.5', v: 1.5 }, { s: '−2.5', v: -2.5 }, { s: '−0.2', v: -0.2 }, { s: '0.8', v: 0.8 }, { s: '−1.1', v: -1.1 },
]
const dec = (v: number) => n(Math.round(v * 1000) / 1000)

const DEN = [2, 3, 4, 5, 6, 8, 10, 12]
const lcm = (a: number, b: number) => (a * b) / gcd(a, b)

export const integers: Record<string, Gen> = {
  add() {
    let a = nz(-20, 20), b = nz(-20, 20)
    if (a > 0 && b > 0) b = -b
    const s = a + b
    return { key: `${a}+${b}`, q: 'Add.', show: `${n(a)} + ${p(b)}`, answer: s, typed: true, wrong: [-s, a - b, -(abs(a) + abs(b)), abs(a) + abs(b)], steps: addSteps(a, b), hint: 'Same signs: add and keep the sign. Different signs: subtract the distances and keep the sign of the one farther from 0.', fig: lineFor(a, s) }
  },
  sub() {
    const a = nz(-15, 15), b = nz(-15, 15)
    const s = a - b
    return {
      key: `${a}-${b}`, q: 'Subtract.', show: `${n(a)} − ${p(b)}`, answer: s, typed: true, wrong: [a + b, -s, -(a + b), s + 2 * (b > 0 ? 1 : -1)],
      steps: [`${n(a)} − ${p(b)} = ${n(a)} + ${p(-b)} | Subtracting a number is adding its opposite.`, ...addSteps(a, -b)],
      hint: `Change "− ${p(b)}" to "+ ${p(-b)}", then add.`, fig: lineFor(a, s),
    }
  },
  mul() {
    const three = Math.random() < 0.3
    const fs = three ? [nz(-6, 6), nz(-5, 5), nz(-4, 4)] : [nz(-12, 12), nz(-12, 12)]
    if (fs.every(f => f > 0)) fs[rand(0, fs.length - 1)] *= -1
    const prod = fs.reduce((x, y) => x * y, 1)
    const negs = fs.filter(f => f < 0).length
    return {
      key: fs.join('x'), q: 'Multiply.', show: fs.map((f, i) => (i === 0 ? n(f) : p(f))).join(' × '), answer: prod, typed: true,
      wrong: [-prod, fs.reduce((x, y) => x + y, 0), abs(prod) === prod ? -prod + 1 : prod - 1],
      steps: [`${fs.map(f => abs(f)).join(' × ')} = ${abs(prod)} | Multiply the numbers without their signs.`, `${negs} negative factor${negs === 1 ? '' : 's'} | ${negs % 2 ? 'An odd number of negatives: the product is negative.' : 'An even number of negatives: the product is positive.'}`, `= ${n(prod)}`],
      hint: 'Count the negative signs. Even: positive. Odd: negative.',
    }
  },
  div() {
    const q = nz(-12, 12), b = nz(-9, 9)
    const a = q * b
    const neg = (a < 0) !== (b < 0)
    return {
      key: `${a}/${b}`, q: 'Divide.', show: `${n(a)} ÷ ${p(b)}`, answer: q, typed: true, wrong: [-q, a - b, b],
      steps: [`${abs(a)} ÷ ${abs(b)} = ${abs(q)} | Divide without the signs.`, `${neg ? 'Different signs: negative.' : 'Same signs: positive.'} | The sign rule is the same as for multiplying.`, `= ${n(q)}`],
      hint: 'Same signs give a positive answer. Different signs give a negative answer.',
    }
  },
  order() {
    const set = shuffle(RATS).reduce<Rat[]>((acc, r) => (acc.length < 4 && !acc.some(x => abs(x.v - r.v) < 1e-9) ? [...acc, r] : acc), [])
    const most = Math.random() < 0.5
    const sorted = [...set].sort((x, y) => x.v - y.v)
    const ans = most ? sorted[3] : sorted[0]
    return {
      key: set.map(r => r.s).join(',') + most, q: `Which number is the ${most ? 'greatest' : 'least'}?`, show: set.map(r => r.s).join(',   '),
      answer: ans.s, wrong: set.filter(r => r !== ans).map(r => r.s),
      steps: [...set.map(r => `${r.s} = ${dec(r.v)}`), `Least to greatest: ${sorted.map(r => r.s).join(', ')} | On a number line, numbers to the right are greater.`, `The ${most ? 'greatest' : 'least'} is ${ans.s}.`],
      hint: 'Change each to a decimal. Among negatives, the one farther from 0 is the smaller.',
    }
  },
  frac() {
    const op = pick(['+', '−', '×', '÷'])
    const b = pick(DEN), d = pick(DEN)
    const a = nz(-b + 1, b - 1), c = nz(1, d - 1) * (Math.random() < 0.5 ? -1 : 1)
    const A = frac(a, b), C = frac(c, d)
    const showC = c < 0 ? `(${C})` : C
    let ans: string, wrong: string[], steps: string[]
    if (op === '+' || op === '−') {
      const L = lcm(b, d), x = a * (L / b), y = c * (L / d), r = op === '+' ? x + y : x - y
      ans = frac(r, L)
      wrong = [frac(op === '+' ? a + c : a - c, b + d), frac(-r, L), frac(op === '+' ? x - y : x + y, L), frac(op === '+' ? a + c : a - c, L), frac(r, b * d === L ? L * 2 : b * d), frac(2 * x, L), frac(x, L), frac(-y, L)]
      steps = [`${A} ${op} ${showC}`, `= ${n(x)}/${L} ${op} ${y < 0 ? `(${n(y)}/${L})` : `${n(y)}/${L}`} | Use the common denominator ${L}.`, `= ${n(r)}/${L} | ${op === '+' ? 'Add' : 'Subtract'} the numerators: ${n(x)} ${op} ${p(y)} = ${n(r)}.`, `= ${ans} | Simplify.`]
    } else if (op === '×') {
      ans = frac(a * c, b * d)
      wrong = [frac(-a * c, b * d), frac(a * d, b * c), frac(a + c, b + d)]
      steps = [`${A} × ${showC}`, `= ${n(a * c)}/${b * d} | Multiply tops, multiply bottoms.`, `= ${ans} | Simplify.`]
    } else {
      ans = frac(a * d, b * c)
      wrong = [frac(a * c, b * d), frac(-a * d, b * c), frac(b * c, a * d)]
      steps = [`${A} ÷ ${showC}`, `= ${A} × ${frac(d, c)} | Dividing is multiplying by the reciprocal.`, (b * c > 0 ? `= ${n(a * d)}/${b * c} | Multiply across.` : `= ${n(-a * d)}/${-b * c} | Multiply across, and move the negative sign to the top.`), `= ${ans} | Simplify, and use the sign rule.`]
    }
    return { key: `${A}${op}${C}`, q: 'Work it out. Write the answer in lowest terms.', show: `${A} ${op} ${showC}`, answer: ans, wrong, steps, hint: op === '+' || op === '−' ? 'Make the denominators the same first. Never add the denominators.' : op === '×' ? 'Multiply the numerators and the denominators, then simplify.' : 'Flip the second fraction and multiply.' }
  },
  dec() {
    const a10 = nz(-60, 60), b10 = nz(-60, 60)
    const op = pick(['+', '−', '×'])
    const a = a10 / 10, b = b10 / 10
    const r = clean(op === '+' ? a + b : op === '−' ? a - b : a * b)
    const bb = op === '−' ? -b : b
    const steps = op === '×'
      ? [`${n(a)} × ${p(b)}`, `${abs(a10)} × ${abs(b10)} = ${abs(a10 * b10)} | Multiply as whole numbers.`, `${n(abs(r))} | One decimal place in each factor: two places in the answer.`, `= ${n(r)} | ${r < 0 ? 'Different signs: negative.' : 'Same signs: positive.'}`]
      : [`${n(a)} ${op} ${p(b)}`, ...(op === '−' ? [`= ${n(a)} + ${p(-b)} | Subtracting is adding the opposite.`] : []), `= ${n(r)} | ${(a < 0) === (bb < 0) ? `Same signs: add ${n(abs(a))} + ${n(abs(bb))} and keep the sign.` : `Different signs: ${n(Math.max(abs(a), abs(bb)))} − ${n(Math.min(abs(a), abs(bb)))}, and keep the sign of the one farther from 0.`}`]
    return { key: `${a}${op}${b}`, q: 'Work it out.', show: `${n(a)} ${op} ${p(b)}`, answer: r, typed: true, wrong: [-r, clean(r * 10), op === '×' ? clean(r / 10) : clean(op === '+' ? a - b : a + b)], steps, hint: op === '×' ? 'Multiply as whole numbers, then count the decimal places.' : 'Line up the decimal points and use the sign rules.' }
  },
  abs() {
    const a = nz(-15, 15), b = nz(-15, 15)
    const r = abs(a) - abs(b)
    return { key: `|${a}|-|${b}|`, q: 'Work it out. |a| is the distance of a from 0.', show: `|${n(a)}| − |${n(b)}|`, answer: r, typed: true, wrong: [a - b, abs(a - b), -r], steps: [`|${n(a)}| = ${abs(a)} and |${n(b)}| = ${abs(b)} | Distance from 0 is never negative.`, `${abs(a)} − ${abs(b)} = ${n(r)}`], hint: 'Find each absolute value first, then subtract.' }
  },
  word(names) {
    return pick(INT_WORDS)(names)
  },
}

const INT_WORDS: ((names: string[]) => Prob)[] = [
  () => {
    const t = -rand(12, 22), w = rand(2, 6), h = rand(2, 4), r = t + w * h
    return { key: `frz${t}${w}${h}`, q: `A freezer at a fish port is at ${n(t)}°C. The power goes out, and it warms up ${w}°C every hour for ${h} hours. What is its temperature now, in °C?`, answer: r, typed: true, wrong: [t - w * h, -r, t + w], steps: [`${n(t)} + ${w} × ${h} | Warming up is adding.`, `= ${n(t)} + ${w * h}`, `= ${n(r)}`], hint: 'Start at the freezer temperature and add the warming.' }
  },
  () => {
    const d1 = rand(5, 15), d2 = rand(3, 10), u = rand(2, 8), r = -d1 - d2 + u
    return { key: `dive${d1}${d2}${u}`, q: `A diver goes ${d1} m below sea level, then ${d2} m deeper, then swims up ${u} m. Where is she now? Give the position as an integer (sea level is 0, below is negative).`, answer: r, typed: true, wrong: [-r, -d1 - d2 - u, d1 + d2 - u], steps: [`${n(-d1)} + ${p(-d2)} + ${u} | Down is negative, up is positive.`, `= ${n(-d1 - d2)} + ${u}`, `= ${n(r)}`], hint: 'Write each move as an integer: down is negative, up is positive. Add them.' }
  },
  names => {
    const who = pick(names), owe = rand(5, 30) * 10, pay = rand(4, 25) * 10, buy = rand(3, 15) * 10, r = -owe + pay - buy
    return { key: `utang${owe}${pay}${buy}`, q: `${who}'s account at the sari-sari store shows ₱${n(-owe)} (owing ₱${owe}). ${who} pays ₱${pay}, then buys ₱${buy} more on credit. What does the account show now, in pesos?`, answer: r, typed: true, wrong: [-r, owe + pay - buy, -owe - pay - buy], steps: [`${n(-owe)} + ${pay} − ${buy} | Paying adds, buying on credit subtracts.`, `= ${n(-owe + pay)} − ${buy}`, `= ${n(r)}`], hint: 'Owing is negative. Paying brings it up; buying on credit brings it down.' }
  },
  () => {
    const f = rand(2, 9), down = f + rand(1, 4), r = f - down
    return { key: `lift${f}${down}`, q: `A mall has floors above the ground floor (1, 2, 3, …) and basements below it, numbered −1, −2, −3, with the ground floor as 0. An elevator on floor ${f} goes down ${down} floors. Which floor is it on now?`, answer: r, typed: true, wrong: [-r, f + down, r - 1], steps: [`${f} − ${down}`, `= ${n(r)} | Going past 0 takes you into the basements.`], hint: 'Count down past 0 into the negatives.' }
  },
  names => {
    const who = pick(names), pr = rand(3, 6), pw = rand(1, 3), right = rand(3, 10), wrong = rand(2, 9), r = pr * right - pw * wrong
    return { key: `quiz${pr}${pw}${right}${wrong}`, q: `In a quiz bee, a right answer earns ${pr} points and a wrong answer loses ${pw} points. ${who} got ${right} right and ${wrong} wrong. What is ${who}'s score?`, answer: r, typed: true, wrong: [pr * right + pw * wrong, pr * right - wrong, -r], steps: [`${right} × ${pr} + ${wrong} × ${p(-pw)} | Each wrong answer is ${n(-pw)}.`, `= ${pr * right} + ${p(-pw * wrong)}`, `= ${n(r)}`], hint: 'Points for right answers are positive; points for wrong ones are negative. Add them.' }
  },
  () => {
    const hill = rand(12, 95) * 10, reef = rand(2, 40)
    return { key: `hill${hill}${reef}`, q: `A hilltop is ${hill} m above sea level. A coral reef is ${reef} m below sea level. How many metres higher is the hilltop than the reef?`, answer: hill + reef, typed: true, wrong: [hill - reef, -(hill + reef), reef - hill], steps: [`${hill} − ${p(-reef)} | Difference: higher minus lower.`, `= ${hill} + ${reef} | Subtracting a negative is adding.`, `= ${hill + reef}`], hint: 'Subtract the lower position (a negative number) from the higher one.' }
  },
  names => {
    const who = pick(names), days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], v = days.map(() => nz(-9, 15) * 10)
    const r = v.reduce((x, y) => x + y, 0)
    return { key: `stall${v.join(',')}`, q: `${who}'s banana-cue stall made these profits (a loss is negative): ${days.map((d, i) => `${d} ₱${n(v[i])}`).join(', ')}. What was the total profit for the four days, in pesos?`, answer: r, typed: true, wrong: [v.reduce((x, y) => x + abs(y), 0), -r, r + 2 * abs(v.find(x => x < 0) ?? 10)], steps: [`${v.map((x, i) => (i ? p(x) : n(x))).join(' + ')}`, `= ${n(v[0] + v[1])} + ${p(v[2])} + ${p(v[3])}`, `= ${n(v[0] + v[1] + v[2])} + ${p(v[3])}`, `= ${n(r)}`], hint: 'Add the profits and the losses as integers, in order.' }
  },
]

// ---------- Algebraic expressions ----------

const xv = () => pick(['x', 'x', 'y', 'n', 'a'])
export const expressions: Record<string, Gen> = {
  eval() {
    const a = pick([1, 2, 3, -1, -2, 4]), b = nz(-6, 6), c = nz(-9, 9), x = nz(-4, 4), v = xv()
    const val = a * x * x + b * x + c
    const co = (k: number) => (k === 1 ? '' : k === -1 ? '−' : n(k))
    const sub = `${co(a)}(${n(x)})² ${b < 0 ? '−' : '+'} ${abs(b)}(${n(x)}) ${c < 0 ? '−' : '+'} ${abs(c)}`
    return {
      key: `${a},${b},${c},${x}`, q: `Find the value when ${v} = ${n(x)}.`, show: poly([a, b, c], v), answer: val, typed: true,
      wrong: [-a * x * x + b * x + c, a * x * x - b * x + c, (a * x) ** 2 + b * x + c, a * 2 * x + b * x + c],
      steps: [`${sub} | Put ${n(x)} in place of ${v}, in brackets.`, `${co(a)}(${x * x}) ${sg2(b * x)} ${c < 0 ? '−' : '+'} ${abs(c)} | Powers first: (${n(x)})² = ${x * x}. A negative squared is positive.`, `${n(a * x * x)} ${sg2(b * x)} ${c < 0 ? '−' : '+'} ${abs(c)} | Then multiply.`, `= ${n(val)} | Add and subtract from left to right.`],
      hint: `Put ${n(x)} in brackets. (${n(x)})² is ${x * x}, not ${n(-x * x)}.`,
    }
  },
  eval2() {
    const a = nz(-5, 5), b = nz(-5, 5), x = nz(-5, 6), y = nz(-5, 6)
    const val = a * x + b * y + x * y
    return {
      key: `${a},${b},${x},${y}`, q: `Find the value when a = ${n(x)} and b = ${n(y)}.`, show: terms([[a, 'a'], [b, 'b'], [1, 'ab']]), answer: val, typed: true,
      wrong: [a * x + b * y - x * y, a * x - b * y + x * y, a * y + b * x + x * y],
      steps: [`${n(a)}(${n(x)}) ${b < 0 ? '−' : '+'} ${abs(b)}(${n(y)}) + (${n(x)})(${n(y)}) | Substitute, using brackets.`, `${n(a * x)} ${sg2(b * y)} ${sg2(x * y)} | Multiply each term.`, `= ${n(val)}`],
      hint: 'Put each number in brackets in place of its letter, multiply, then add.',
    }
  },
  like() {
    const sq = Math.random() < 0.4, v = xv()
    let a = nz(-9, 9), c = nz(-9, 9)
    if (a + c === 0) c += 1
    if (c === 0) c = 2
    const b = nz(-12, 12), d = nz(-12, 12)
    const [V1, V0] = sq ? [v + '²', v] : [v, '']
    const parts = shuffle<[number, string]>([[a, V1], [b, V0], [c, V1], [d, V0]])
    const ans = terms([[a + c, V1], [b + d, V0]])
    const wrong = sq
      ? [terms([[a + b + c + d, V1]]), terms([[a + c, v + '⁴'], [b + d, v + '²']]), terms([[a - c, V1], [b + d, V0]]), terms([[a + c, V1], [b - d, V0]])]
      : [terms([[a + b + c + d, v]]), terms([[a - c, v], [b + d, '']]), terms([[a + c, v], [b - d, '']]), terms([[a + c, v], [-(b + d), '']])]
    if (b + d === 0) wrong.push(terms([[a + c, V1], [2 * b, V0]]))
    wrong.push(terms([[-(a + c), V1], [b + d, V0]]), terms([[a + c + (a + c > 0 ? 1 : -1), V1], [b + d, V0]]))
    return {
      key: parts.map(t => t.join('')).join(','), q: 'Simplify by combining like terms.', show: terms(parts), answer: ans, wrong,
      steps: [`${terms(parts)}`, `= ${terms([[a, V1], [c, V1]])} ${sg3(terms([[b, V0], [d, V0]]))} | Group like terms: same letter, same power. Each term keeps its sign.`, `= ${ans} | Add the coefficients: ${n(a)} + ${p(c)} = ${n(a + c)}${V0 ? '' : ` and ${n(b)} + ${p(d)} = ${n(b + d)}`}.`],
      hint: `Only like terms combine: ${V1} terms with ${V1} terms${V0 ? `, ${V0} terms with ${V0} terms` : ', numbers with numbers'}. Keep each term's sign.`,
    }
  },
  dist() {
    const v = xv(), a = nz(2, 6), b = nz(1, 5), c = nz(-9, 9), k = pick([-1, -1, -2, -3, 2, 3]), d = nz(1, 6), e = nz(-9, 9)
    const X = a * b + k * d, C = a * c + k * e
    const showK = k === -1 ? '− ' : k === 1 ? '+ ' : k < 0 ? `− ${-k}` : `+ ${k}`
    const ex = `${a}(${terms([[b, v], [c, '']])}) ${showK}(${terms([[d, v], [e, '']])})`
    const ans = terms([[X, v], [C, '']])
    return {
      key: ex, q: 'Simplify.', show: ex, answer: ans,
      wrong: [terms([[X, v], [c + k * e, '']]), terms([[X, v], [a * c - k * e, '']]), terms([[a * b - k * d, v], [a * c - k * e, '']]), terms([[X, v], [a * c + e, '']])],
      steps: [`${terms([[a * b, v], [a * c, '']])} | Multiply ${a} by both terms: ${a}·${b}${v} and ${a}·${p(c)}.`, `${terms([[k * d, v], [k * e, '']])} | Multiply ${n(k)} by both terms. The sign goes in too.`, `${terms([[a * b, v], [a * c, '']])} ${sg3(terms([[k * d, v], [k * e, '']]))} | Put them together.`, `= ${ans} | Combine like terms.`],
      hint: k < 0 ? `The ${n(k)} multiplies both terms in its brackets, so the sign of the last term changes too.` : `Multiply the number outside by every term inside the brackets.`,
    }
  },
  coef() {
    const cs = [nz(-9, 9), nz(-9, 9), nz(-9, 9), nz(-12, 12)]
    const which = rand(0, 3)
    const ask = which === 0 ? 'x³' : which === 1 ? 'x²' : which === 2 ? 'x' : ''
    const ans = cs[which]
    return {
      key: cs.join(',') + which, q: ask ? `What is the coefficient of ${ask}?` : 'What is the constant term?', show: poly(cs), answer: ans, typed: true,
      wrong: [abs(ans) === ans ? -ans : abs(ans), 3 - which, cs[(which + 1) % 4]],
      steps: [`${poly(cs)}`, ask ? `The ${ask} term is ${terms([[ans, ask]])}. | The coefficient is the number in front, with its sign${abs(ans) === 1 ? ' (x alone means 1x)' : ''}.` : `The term with no letter is ${n(ans)}. | Keep its sign.`, `Answer: ${n(ans)}`],
      hint: 'The sign in front of a term belongs to it.',
    }
  },
  translate(names) {
    return pick(TRANSLATE)(names)
  },
  perim() {
    const a = rand(2, 5), b = rand(1, 9), c = rand(1, 3), d = nz(-3, 6)
    const L = terms([[a, 'x'], [b, '']]), W = terms([[c, 'x'], [d, '']])
    const ans = terms([[2 * (a + c), 'x'], [2 * (b + d), '']])
    return {
      key: `${L}|${W}`, q: 'Write the perimeter of the rectangle in simplest form.', fig: { t: 'rect', w: L, h: W }, figAll: true, answer: ans,
      wrong: [terms([[a + c, 'x'], [b + d, '']]), terms([[2 * (a + c), 'x'], [b + d, '']]), terms([[2 * a + c, 'x'], [2 * b + d, '']])],
      steps: [`P = 2(length) + 2(width)`, `= 2(${L}) + 2(${W})`, `= ${terms([[2 * a, 'x'], [2 * b, '']])} ${sg3(terms([[2 * c, 'x'], [2 * d, '']]))} | Distribute the 2s.`, `= ${ans} | Combine like terms.`],
      hint: 'A rectangle has two lengths and two widths. Add all four sides.',
    }
  },
}
function sg2(v: number) { return v < 0 ? `− ${-v}` : `+ ${v}` }
/** Joins a second expression after a first: "+ 3x − 2" or "− 3x + 2" stays as written. */
function sg3(e: string) { return e.startsWith('−') ? `− ${e.slice(1)}` : `+ ${e}` }

const TRANSLATE: ((names: string[]) => Prob)[] = [
  () => { const k = rand(2, 9), m = rand(2, 5); return tr(`${k} less than ${times(m)} a number n`, `${m}n − ${k}`, [`${k} − ${m}n`, `${m}(n − ${k})`, `${m}n + ${k}`], `"${k} less than" something means that thing minus ${k}.`) },
  () => { const k = rand(2, 9), m = rand(2, 5); return tr(`${times(m)} the sum of a number n and ${k}`, `${m}(n + ${k})`, [`${m}n + ${k}`, `${k}(n + ${m})`, `n + ${m * k + 1}`], `"${times(m)} the sum" means the whole sum is multiplied: use brackets.`) },
  () => { const k = rand(2, 9), m = rand(3, 9); return tr(`the product of ${m} and a number n, decreased by ${k}`, `${m}n − ${k}`, [`${m}(n − ${k})`, `${k} − ${m}n`, `${m} + n − ${k}`], 'Find the product first, then decrease it.') },
  () => { const k = rand(2, 9), m = rand(2, 6); return tr(`a number n divided by ${m}, plus ${k}`, `n/${m} + ${k}`, [`(n + ${k})/${m}`, `${m}n + ${k}`, `${m}/n + ${k}`], 'Divide n first, then add.') },
  () => { const k = rand(2, 9); return tr(`the square of a number n, minus ${k}`, `n² − ${k}`, [`2n − ${k}`, `(n − ${k})²`, `${k} − n²`], 'The square of n is n², not 2n.') },
  () => { const k = rand(3, 12); return tr(`${k} more than half of a number n`, `n/2 + ${k}`, [`2n + ${k}`, `(n + ${k})/2`, `${k} − n/2`], 'Half of n is n/2. Then add.') },
  () => { const k = rand(3, 12), m = rand(2, 4); return tr(`${times(m)} the difference of a number n and ${k}`, `${m}(n − ${k})`, [`${m}n − ${k}`, `${m}(${k} − n)`, `n − ${m * k + 1}`], 'The difference of n and k is n − k, in that order. Then multiply it all.') },
  names => { const [who, oth] = two(names), k = rand(2, 9) * 5, m = rand(2, 4); return tr(`${who} has n pesos. ${oth} has ₱${k} less than ${times(m)} as much as ${who}. How much does ${oth} have?`, `${m}n − ${k}`, [`${k} − ${m}n`, `${m}(n − ${k})`, `${m}n + ${k}`], `${times(m)} as much is ${m}n. "Less than" means subtract.`, true) },
  () => { const pr = rand(45, 60), bag = rand(5, 20); return tr(`Rice costs ₱${pr} a kilo. What is the cost of n kilos of rice and one ₱${bag} bayong?`, `${pr}n + ${bag}`, [`${bag}n + ${pr}`, `${pr}(n + ${bag})`, `${pr + bag}n`], 'Each kilo costs the same, so multiply by n. The bayong is bought once.', true) },
  () => { const base = rand(12, 15), per = pick([2, 3]), first = rand(3, 5); return tr(`A jeepney ride costs ₱${base} for the first ${first} km and ₱${per} for each km after that. What is the fare for a ride of n km (n more than ${first})?`, `${base} + ${per}(n − ${first})`, [`${base} + ${per}n`, `${per}(n − ${first})`, `${base}n + ${per}`], `Only the kilometres after the first ${first} are charged ₱${per} each: there are n − ${first} of them.`, true) },
]
const times = (m: number) => (m === 2 ? 'twice' : m === 3 ? 'three times' : `${m} times`)
function tr(words: string, ans: string, wrong: string[], why: string, full?: boolean): Prob {
  return { key: words, q: full ? words : `Write as an expression: ${words}.`, answer: ans, wrong, steps: [why, `Answer: ${ans}`], hint: why }
}

// ---------- Linear equations ----------

/** Steps for ax + b = c (a ≠ 0). */
function solveSteps(a: number, b: number, c: number, v = 'x'): string[] {
  const out: string[] = []
  if (b !== 0) out.push(`${terms([[a, v]])} = ${n(c)} ${b > 0 ? '−' : '+'} ${abs(b)} | ${b > 0 ? 'Subtract' : 'Add'} ${abs(b)} on both sides.`, `${terms([[a, v]])} = ${n(c - b)}`)
  if (a !== 1) out.push(`${v} = ${n(c - b)} ÷ ${p(a)} | Divide both sides by ${n(a)}.`)
  out.push(`${v} = ${n((c - b) / a)}`)
  return out
}
const check = (lhs: string, val: number) => `Check: ${lhs} = ${n(val)} ✓`

export const equations: Record<string, Gen> = {
  one() {
    const x = nz(-10, 10), a = nz(-9, 9) || 2, b = nz(-20, 20), c = a * x + b
    const lhs = terms([[a, 'x'], [b, '']])
    return { key: `${lhs}=${c}`, q: 'Solve for x.', show: `${lhs} = ${n(c)}`, answer: x, typed: true, wrong: [-x, (c + b) / a, c - b - a, (c - b) * a], steps: [`${lhs} = ${n(c)}`, ...solveSteps(a, b, c), check(`${n(a)}(${n(x)}) ${sg2(b)}`, c)], hint: 'Undo the adding or subtracting first, then undo the multiplying. Do the same to both sides.' }
  },
  both() {
    const x = nz(-8, 8), a = nz(-7, 9), c = nz(-7, 9)
    const A = a === c ? a + 2 : a
    const b = nz(-15, 15), d = (A - c) * x + b
    const L = terms([[A, 'x'], [b, '']]), R = terms([[c, 'x'], [d, '']])
    return {
      key: `${L}=${R}`, q: 'Solve for x.', show: `${L} = ${R}`, answer: x, typed: true, wrong: [-x, (d - b) / (A + c), (d + b) / (A - c)],
      steps: [`${L} = ${R}`, `${terms([[A, 'x'], [-c, 'x']])} ${sg2(b)} = ${n(d)} | ${c > 0 ? 'Subtract' : 'Add'} ${terms([[abs(c), 'x']])} on both sides to get x on one side.`, `${terms([[A - c, 'x'], [b, '']])} = ${n(d)}`, ...solveSteps(A - c, b, d)],
      hint: 'Get the x terms on one side and the numbers on the other. Change the sign when a term moves across.',
    }
  },
  paren() {
    const x = nz(-9, 9), a = pick([2, 3, 4, 5, -2, -3]), b = nz(-8, 8), d = Math.random() < 0.5 ? 0 : nz(-10, 10)
    const e = a * (x + b) + d
    const lhs = `${n(a)}(${xb(b)})${d ? ' ' + sg2(d) : ''}`
    return {
      key: lhs + e, q: 'Solve for x.', show: `${lhs} = ${n(e)}`, answer: x, typed: true, wrong: [-x, (e - d) / a - b + 2 * b, (e - d - b) / a].filter(v => Number.isInteger(v)),
      steps: [`${lhs} = ${n(e)}`, `${terms([[a, 'x'], [a * b, '']])}${d ? ' ' + sg2(d) : ''} = ${n(e)} | Distribute ${n(a)} to both terms.`, ...(d ? [`${terms([[a, 'x'], [a * b + d, '']])} = ${n(e)} | Combine the numbers.`] : []), ...solveSteps(a, a * b + d, e)],
      hint: `Multiply ${n(a)} by both x and ${n(b)} first.`,
    }
  },
  frac() {
    const a = pick([2, 3, 4, 5, 6]), k = nz(-8, 8), x = a * k, b = nz(-9, 9), c = k + b
    const top = Math.random() < 0.5
    if (top) {
      const lhs = `x/${a} ${sg2(b)}`
      return { key: lhs + c, q: 'Solve for x.', show: `${lhs} = ${n(c)}`, answer: x, typed: true, wrong: [k, (c + b) * a, (c - b) / a].filter(v => Number.isFinite(v)), steps: [`${lhs} = ${n(c)}`, `x/${a} = ${n(c - b)} | ${b > 0 ? 'Subtract' : 'Add'} ${abs(b)} on both sides.`, `x = ${n(c - b)} × ${a} | Multiply both sides by ${a}.`, `x = ${n(x)}`], hint: `Undo the ${b > 0 ? 'adding' : 'subtracting'} first, then multiply by ${a}.` }
    }
    const t = x + b // (x + b)/a = t/a… make (x + b)/a = m with x + b = a·m
    const m = rand(-6, 6), X = a * m - b
    void t
    const lhs = `(${xb(b)})/${a}`
    return { key: lhs + m, q: 'Solve for x.', show: `${lhs} = ${n(m)}`, answer: X, typed: true, wrong: [a * m + b, m - b, a * (m - b)], steps: [`${lhs} = ${n(m)}`, `${xb(b)} = ${n(a * m)} | Multiply both sides by ${a}.`, `x = ${n(a * m)} ${b > 0 ? '−' : '+'} ${abs(b)} | ${b > 0 ? 'Subtract' : 'Add'} ${abs(b)}.`, `x = ${n(X)}`], hint: `Multiply both sides by ${a} first, to clear the fraction.` }
  },
  word(names) {
    return pick(EQ_WORDS)(names)
  },
}
/** A quotient to two places, cut (not rounded) and marked … when it does not end. */
const d2 = (v: number) => (Number.isInteger(v) ? String(v) : `${(Math.floor(v * 100) / 100).toFixed(2)}…`)
const xb = (b: number) => terms([[1, 'x'], [b, '']])

function wp(key: string, q: string, fil: NonNullable<Prob['fil']>, ans: number, wrong: number[], let_: string, eq: string, solve: string[], hint: string): Prob {
  return { key, q, fil, answer: ans, typed: true, wrong, steps: [`Let ${let_}.`, `${eq} | Write the equation.`, ...solve], hint }
}

const EQ_WORDS: ((names: string[]) => Prob)[] = [
  () => { const x = rand(-10, 40), S = 3 * x + 3; return wp(`ci${S}`, `The sum of three consecutive integers is ${n(S)}. What is the largest of the three?`, { q: `Ang kabuuan ng tatlong magkakasunod na integer ay ${n(S)}. Ano ang pinakamalaki?`, start: `Pinakamaliit ang x, kasunod ang x + 1 at x + 2.`, hint: `Ang pinakamalaki ang hinahanap.` }, x + 2, [x, x + 1, S / 3 + 2 === x + 2 ? x + 3 : S / 3], 'x, x + 1 and x + 2 be the integers', `x + (x + 1) + (x + 2) = ${n(S)}`, [`3x + 3 = ${n(S)}`, `3x = ${n(S - 3)}`, `x = ${n(x)}`, `The largest is x + 2 = ${n(x + 2)}.`], 'Call the smallest x. The next ones are x + 1 and x + 2. The question asks for the largest.') },
  () => { const x = 2 * rand(5, 40), S = 2 * x + 2; return wp(`ce${S}`, `The sum of two consecutive even integers is ${S}. What is the smaller one?`, { q: `Ang kabuuan ng dalawang magkasunod na even na integer ay ${S}. Ano ang mas maliit na bilang?`, start: `Ang magkasunod na even na integer ay x at x + 2.`, hint: `Dalawa ang pagitan ng mga ito.` }, x, [x + 2, S / 2, x - 2], 'x and x + 2 be the even integers', `x + (x + 2) = ${S}`, [`2x + 2 = ${S}`, `2x = ${S - 2}`, `x = ${x}`], 'Consecutive even integers go up by 2: x and x + 2.') },
  names => { const who = pick(names.filter(m => !m.startsWith('Lola'))) || 'Biboy', k = rand(3, 6), b = rand(8, 15), S = (k + 1) * b; return wp(`age${k}${b}`, `Lola Nena is ${k} times as old as ${who}. The sum of their ages is ${S}. How old is ${who}?`, { q: `Ang edad ni Lola Nena ay ${k} na ulit ng edad ni ${who}. Ang kabuuan ng edad nila ay ${S}. Ilang taon si ${who}?`, start: `Ang edad ni ${who} ay x at kay Lola ay ${k}x.`, hint: `Pagsamahin ang dalawang edad para makuha ang ${S}.` }, b, [k * b, S / k, S - k * b + 1], `x be ${who}'s age, so Lola is ${k}x`, `x + ${k}x = ${S}`, [`${k + 1}x = ${S}`, `x = ${b}`, check(`${b} + ${k * b}`, S)], `If ${who} is x, Lola is ${k}x. Together they make ${S}.`) },
  names => { const who = pick(names), A = rand(6, 14), y = rand(20 - A, 26 - A), M = 2 * (A + y) - y; return wp(`fut${A}${M}`, `${who} is ${A} years old and ${who}'s mother is ${M}. In how many years will the mother be twice as old as ${who}?`, { q: `Si ${who} ay ${A} taong gulang at ang nanay niya ay ${M}. Pagkalipas ng ilang taon magiging doble ng edad ni ${who} ang edad ng nanay niya?`, start: `Ang x ay bilang ng mga taon.`, hint: `Parehong madaragdagan ng x ang edad ng nanay at ng anak.` }, y, [M - A, M / 2 - A, y + 2], `x be the number of years`, `${M} + x = 2(${A} + x)`, [`${M} + x = ${2 * A} + 2x | Distribute.`, `${M} − ${2 * A} = 2x − x`, `x = ${y}`], 'In x years both ages go up by x. Then the mother\'s age equals 2 times the child\'s.') },
  names => { const who = pick(names), f = pick([12, 15, 20]), r = pick([3, 4, 5]), x = rand(2, 9), T = f + r * x; return wp(`tric${f}${r}${T}`, `A tricycle ride costs ₱${f} for the first kilometre and ₱${r} for each kilometre after that. ${who} paid ₱${T}. How many kilometres after the first did ${who} ride?`, { q: `Ang pamasahe sa traysikel ay ₱${f} sa unang kilometro at ₱${r} sa bawat karagdagang kilometro. Nagbayad si ${who} ng ₱${T}. Ilang kilometro ang tinakbo bukod sa una?`, start: `Ang x ay dagdag na kilometro.`, hint: `Ibawas muna ang pamasahe sa unang kilometro.` }, x, [x + 1, T / r, (T + f) / r].filter(Number.isInteger), 'x be the kilometres after the first', `${f} + ${r}x = ${T}`, solveSteps(r, f, T), `Write: first-km price + ${r} × (extra km) = ${T}.`) },
  names => { const who = pick(names), k = rand(3, 8), x = rand(15, 45), pen = rand(8, 25), T = k * x + pen; return wp(`nb${k}${x}${pen}`, `${who} bought ${k} notebooks and one ₱${pen} ballpen. ${who} paid ₱${T} in all. How much does one notebook cost, in pesos?`, { q: `Bumili si ${who} ng ${k} kuwaderno at isang bolpen na ₱${pen}. Nagbayad siya ng ₱${T}. Ilang piso ang isang kuwaderno?`, start: `Ang x ay presyo ng isang kuwaderno.`, hint: `Ibawas muna ang presyo ng bolpen.` }, x, [(T + pen) / k, T / k, x + pen].filter(Number.isInteger), 'x be the cost of one notebook', `${k}x + ${pen} = ${T}`, solveSteps(k, pen, T), `${k} notebooks cost ${k}x. Add the ballpen and set it equal to ${T}.`) },
  () => { const w = rand(4, 20), d = rand(2, 10), P = 2 * (2 * w + d); return wp(`gard${w}${d}`, `A rectangular garden is ${d} m longer than it is wide. Its perimeter is ${P} m. How wide is it, in metres?`, { q: `Mas mahaba nang ${d} m ang haba kaysa lapad ng parihabang hardin. Ang perimetro ay ${P} m. Ilang metro ang lapad?`, start: `Ang lapad ay x at ang haba ay x + ${d}.`, hint: `Dalawang haba at dalawang lapad ang bumubuo sa perimetro.` }, w, [w + d, P / 4, (P - d) / 2].filter(Number.isInteger), `x be the width, so the length is x + ${d}`, `2x + 2(x + ${d}) = ${P}`, [`4x + ${2 * d} = ${P} | Distribute and combine.`, `4x = ${P - 2 * d}`, `x = ${w}`], 'Perimeter = 2 widths + 2 lengths, and the length is the width plus the extra.') },
  names => { const [a, b] = two(names), x = rand(5, 40) * 10, d = rand(1, 10) * 10, T = 2 * x + d; return wp(`share${x}${d}`, `₱${T} is shared between ${a} and ${b} so that ${b} gets ₱${d} more than ${a}. How much does ${a} get, in pesos?`, { q: `Naghati sina ${a} at ${b} sa ₱${T}. Mas malaki nang ₱${d} ang nakuha ni ${b} kaysa kay ${a}. Ilang piso ang nakuha ni ${a}?`, start: `Ang kay ${a} ay x at ang kay ${b} ay x + ${d}.`, hint: `Ang pinagsamang bahagi ay ₱${T}.` }, x, [x + d, T / 2, (T + d) / 2], `x be ${a}'s share, so ${b} gets x + ${d}`, `x + (x + ${d}) = ${T}`, [`2x + ${d} = ${T}`, `2x = ${T - d}`, `x = ${x}`], `Both shares together make ₱${T}. One share is x, the other is x + ${d}.`) },
  names => { const who = pick(names), N = rand(10, 30), t = rand(2, N - 2), V = 5 * (N - t) + 10 * t; return wp(`coin${N}${V}`, `${who} has ${N} coins, all ₱5 and ₱10 coins. They are worth ₱${V} in all. How many ₱10 coins does ${who} have?`, { q: `May ${N} barya si ${who}, puro ₱5 at ₱10. Ang kabuuang halaga ay ₱${V}. Ilan ang tig-₱10?`, start: `May x na tig-₱10 at ${N} − x na tig-₱5.`, hint: `Pagsamahin ang halaga ng dalawang pangkat ng barya.` }, t, [N - t, V / 10, (V - 5 * N) / 10].filter(Number.isInteger), `x be the number of ₱10 coins, so there are ${N} − x ₱5 coins`, `10x + 5(${N} − x) = ${V}`, [`10x + ${5 * N} − 5x = ${V} | Distribute.`, `5x = ${V - 5 * N}`, `x = ${t}`], 'Value of the ₱10 coins + value of the ₱5 coins = total value.') },
  () => { const x = rand(-12, 30), m = rand(2, 5), k = rand(1, 15), r = m * x - k; return wp(`puz${m}${k}${r}`, `${times(m).charAt(0).toUpperCase() + times(m).slice(1)} a number, decreased by ${k}, is ${n(r)}. What is the number?`, { q: `Ang isang bilang ay minultiplika sa ${m} at binawasan ng ${k}. Ang resulta ay ${n(r)}. Ano ang bilang?`, start: `Ang x ay ang bilang.`, hint: `Isulat ang pagpaparami bago ang pagbabawas.` }, x, [(r - k) / m, -x, r + k].filter(Number.isInteger), 'x be the number', `${m}x − ${k} = ${n(r)}`, solveSteps(m, -k, r), `Write ${m}x − ${k} = ${n(r)}, then solve.`) },
  () => { const ad = pick([50, 60, 80]), ch = pick([20, 25, 30]), x = rand(1, 6), T = 2 * ad + ch * x; return wp(`tix${ad}${ch}${T}`, `At the barangay fiesta, an adult ticket to the show costs ₱${ad} and a child ticket costs ₱${ch}. A family bought 2 adult tickets and some child tickets for ₱${T}. How many child tickets did they buy?`, { q: `Sa pista ng barangay, ₱${ad} ang tiket ng nakatatanda at ₱${ch} ang sa bata. Nagbayad ang pamilya ng ₱${T} para sa 2 tiket ng nakatatanda at ilang tiket ng bata. Ilang tiket ng bata ang binili?`, start: `Ang x ay bilang ng mga tiket ng bata.`, hint: `Ibawas muna ang halaga ng dalawang tiket ng nakatatanda.` }, x, [x + 2, (T - ad) / ch, T / ch].filter(Number.isInteger), 'x be the number of child tickets', `2(${ad}) + ${ch}x = ${T}`, [`${2 * ad} + ${ch}x = ${T}`, `${ch}x = ${T - 2 * ad}`, `x = ${x}`], 'Cost of the adult tickets + cost of the child tickets = total.') },
  () => { const m = pick([99, 149, 199, 299]), r = pick([15, 20, 25, 30]), x = rand(2, 10), T = m + r * x; return wp(`load${m}${r}${T}`, `A mobile data plan costs ₱${m} a month, plus ₱${r} for each extra GB used. This month's bill was ₱${T}. How many extra GB were used?`, { q: `₱${m} kada buwan ang mobile data at ₱${r} bawat dagdag na GB. Ang bayarin ngayong buwan ay ₱${T}. Ilang dagdag na GB ang nagamit?`, start: `Ang x ay bilang ng dagdag na GB.`, hint: `Ibawas muna ang buwanang bayad.` }, x, [T / r, (T + m) / r, x + 1].filter(Number.isInteger), 'x be the extra GB', `${m} + ${r}x = ${T}`, solveSteps(r, m, T), `Monthly fee + ${r} × (extra GB) = ${T}.`) },
  () => { const w = pick([25, 50]), x = rand(3, 11), l = w - 2 * x; return wp(`sack${w}${x}`, `A sack holds ${w} kg of rice. A store owner fills 2-kg bags from it. After filling some bags, ${l} kg is left in the sack. How many bags did she fill?`, { q: `May ${w} kg ng bigas sa sako. Naglagay ang tindera ng tig-2 kg sa mga supot. Kung ${l} kg ang natira, ilang supot ang napuno?`, start: `Ang x ay bilang ng mga supot.`, hint: `Ibawas ang 2 kg sa bawat supot mula sa ${w} kg.` }, x, [w - l, (w + l) / 2, l / 2].filter(Number.isInteger), 'x be the number of bags', `${w} − 2x = ${l}`, [`−2x = ${l} − ${w} | Subtract ${w} on both sides.`, `−2x = ${n(l - w)}`, `x = ${x} | Divide by −2.`], `Each bag takes 2 kg away from ${w}. What is left is ${l}.`) },
]
const two = (names: string[]) => { const a = pick(names); const rest = names.filter(m => m !== a); return [a, rest.length ? pick(rest) : 'Carlo'] }

// ---------- Linear inequalities ----------

type Op = '<' | '>' | '≤' | '≥'
const FLIP: Record<Op, Op> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }
const STRICT: Record<Op, Op> = { '<': '≤', '>': '≥', '≤': '<', '≥': '>' }
const holds = (v: number, op: Op, k: number) => (op === '<' ? v < k : op === '>' ? v > k : op === '≤' ? v <= k : v >= k)

function ineqSteps(a: number, b: number, op: Op, c: number): string[] {
  const out: string[] = []
  if (b !== 0) out.push(`${terms([[a, 'x']])} ${op} ${n(c - b)} | ${b > 0 ? 'Subtract' : 'Add'} ${abs(b)} on both sides. The sign stays.`)
  const k = (c - b) / a
  if (a < 0) out.push(`x ${FLIP[op]} ${n(k)} | Divide by ${n(a)}. Dividing by a negative number flips the sign.`)
  else if (a !== 1) out.push(`x ${op} ${n(k)} | Divide by ${a}. A positive number keeps the sign.`)
  return out
}

export const inequalities: Record<string, Gen> = {
  solve() {
    const k = rand(-6, 6), a = nz(-5, 5), b = nz(-12, 12), op = pick<Op>(['<', '>', '≤', '≥']), c = a * k + b
    const res: Op = a < 0 ? FLIP[op] : op
    const lhs = terms([[a, 'x'], [b, '']])
    const ans = `x ${res} ${n(k)}`
    return {
      key: `${lhs}${op}${c}`, q: 'Solve.', show: `${lhs} ${op} ${n(c)}`, answer: ans, wrong: [`x ${FLIP[res]} ${n(k)}`, `x ${STRICT[res]} ${n(k)}`, `x ${res} ${n(-k)}`, `x ${FLIP[res]} ${n(-k)}`],
      steps: [`${lhs} ${op} ${n(c)}`, ...ineqSteps(a, b, op, c)], hint: a < 0 ? 'You divide by a negative number here. What happens to the sign?' : 'Solve it like an equation. The sign stays because you divide by a positive number.',
    }
  },
  both() {
    const k = rand(-5, 5), a = nz(-6, 6)
    let c = nz(-6, 6)
    if (c === a) c = a + 1 || 1
    const b = nz(-10, 10), op = pick<Op>(['<', '>', '≤', '≥']), d = (a - c) * k + b
    const L = terms([[a, 'x'], [b, '']]), R = terms([[c, 'x'], [d, '']])
    const res: Op = a - c < 0 ? FLIP[op] : op
    return {
      key: `${L}${op}${R}`, q: 'Solve.', show: `${L} ${op} ${R}`, answer: `x ${res} ${n(k)}`, wrong: [`x ${FLIP[res]} ${n(k)}`, `x ${STRICT[res]} ${n(k)}`, `x ${res} ${n(-k)}`],
      steps: [`${L} ${op} ${R}`, `${terms([[a - c, 'x'], [b, '']])} ${op} ${n(d)} | ${c > 0 ? 'Subtract' : 'Add'} ${terms([[abs(c), 'x']])} on both sides.`, ...ineqSteps(a - c, b, op, d)],
      hint: 'Collect the x terms on one side. If you then divide by a negative number, flip the sign.',
    }
  },
  graph() {
    const k = rand(-4, 4), op = pick<Op>(['<', '>', '≤', '≥'])
    const ans = `x ${op} ${n(k)}`
    const rev = Math.random() < 0.35
    const written = rev ? `${n(k)} ${FLIP[op]} x` : ans
    const ops: Op[] = ['<', '>', '≤', '≥']
    return {
      key: written, q: 'Which number line shows the inequality?', show: written, answer: ans, wrong: ops.filter(o => o !== op).map(o => `x ${o} ${n(k)}`), lines: true,
      steps: [...(rev ? [`${written} means ${ans} | Read it from x: if ${n(k)} is ${FLIP[op] === '<' || FLIP[op] === '≤' ? 'less' : 'greater'} than x, then x is ${op === '>' || op === '≥' ? 'greater' : 'less'} than ${n(k)}.`] : []), `${op === '<' || op === '>' ? 'Open circle' : 'Closed (filled) circle'} at ${n(k)} | ${op === '<' || op === '>' ? `${n(k)} itself is not included.` : `${n(k)} itself is included.`}`, `Shade to the ${op === '>' || op === '≥' ? 'right' : 'left'} | ${op === '>' || op === '≥' ? 'Greater numbers are to the right.' : 'Smaller numbers are to the left.'}`],
      hint: 'Open circle for < and >, filled circle for ≤ and ≥. Then: which way are the numbers that work?',
    }
  },
  read() {
    const k = rand(-4, 4), op = pick<Op>(['<', '>', '≤', '≥'])
    const ans = `x ${op} ${n(k)}`
    const fig: Fig = { t: 'nl', min: Math.min(-2, k - 4), max: Math.max(2, k + 4), ray: { x: k, dir: op === '>' || op === '≥' ? 1 : -1, open: op === '<' || op === '>' } }
    return {
      key: 'read' + ans, q: 'Which inequality does the number line show?', fig, figAll: true, answer: ans, wrong: [`x ${STRICT[op]} ${n(k)}`, `x ${FLIP[op]} ${n(k)}`, `x ${op} ${n(-k === k ? k + 1 : -k)}`],
      steps: [`The circle is at ${n(k)} and it is ${op === '<' || op === '>' ? 'open' : 'filled'}. | ${op === '<' || op === '>' ? 'Open: use < or >.' : 'Filled: use ≤ or ≥.'}`, `The shading goes ${op === '>' || op === '≥' ? 'right' : 'left'}. | ${op === '>' || op === '≥' ? 'x is greater.' : 'x is less.'}`, `Answer: ${ans}`],
      hint: 'Look at the circle (open or filled) and the direction of the shading.',
    }
  },
  which() {
    const k = rand(-4, 6), a = pick([2, 3, 4, -2, -3]), b = nz(-8, 8), op = pick<Op>(['<', '>', '≤', '≥']), c = a * k + b
    const res: Op = a < 0 ? FLIP[op] : op
    const cand = [-9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(v => abs(v - k) <= 5)
    const good = shuffle(cand.filter(v => holds(v, res, k)))
    const bad = cand.filter(v => !holds(v, res, k)).sort((x, y) => abs(x - k) - abs(y - k))
    const ans = good.find(v => v === k) ?? good[0]
    const lhs = terms([[a, 'x'], [b, '']])
    return {
      key: `w${lhs}${op}${c}`, q: 'Which number is a solution?', show: `${lhs} ${op} ${n(c)}`, answer: ans, wrong: bad.slice(0, 3),
      steps: [`${lhs} ${op} ${n(c)}`, ...ineqSteps(a, b, op, c), `${n(ans)} ${res} ${n(k)} is true, so ${n(ans)} is a solution.`],
      hint: 'Solve it first, or put each choice in for x and see which one makes it true.',
    }
  },
  word(names) {
    return pick(INEQ_WORDS)(names)
  },
}

function iw(key: string, q: string, ans: number, wrong: number[], setup: string, ineq: string, solve: string[], hint: string): Prob {
  return { key, q, answer: ans, typed: true, wrong, steps: [setup, `${ineq} | Write the inequality.`, ...solve], hint }
}
const INEQ_WORDS: ((names: string[]) => Prob)[] = [
  names => { const who = pick(names), c = rand(25, 60), B = c * rand(4, 12) + rand(1, c - 1), k = Math.floor(B / c); return iw(`nbk${c}${B}`, `${who} has ₱${B}. A notebook costs ₱${c}. At most how many notebooks can ${who} buy?`, k, [k + 1, B - c, Math.round(B / c) === k ? k - 1 : Math.round(B / c)], 'Let x = the number of notebooks.', `${c}x ≤ ${B}`, [`x ≤ ${B}/${c} = ${d2(B / c)}`, `x = ${k} | The largest whole number that works.`], 'The cost must be at most the money: c·x ≤ budget. Round down: you cannot buy part of a notebook.') },
  () => { const W = pick([300, 350, 400]), d = rand(55, 80), s = pick([25, 50]), k = Math.floor((W - d) / s); return iw(`tri${W}${d}${s}`, `A tricycle can safely carry at most ${W} kg. The driver weighs ${d} kg. How many ${s}-kg sacks of rice can it carry, at most?`, k, [k + 1, Math.floor(W / s), k - 1], 'Let x = the number of sacks.', `${d} + ${s}x ≤ ${W}`, [`${s}x ≤ ${W - d}`, `x ≤ ${d2((W - d) / s)}`, `x = ${k} | Round down.`], 'Driver + sacks must be at most the limit. Then round down.') },
  names => { const who = pick(names), need = rand(60, 90), has = rand(20, 50), pt = pick([3, 4, 5, 6]), k = Math.ceil((need - has) / pt); return iw(`pts${need}${has}${pt}`, `${who} needs at least ${need} points to join the math team. ${who} has ${has} points, and each right answer in the final round is worth ${pt} points. At least how many right answers does ${who} need?`, k, [k - 1, Math.floor((need - has) / pt) === k ? k + 1 : Math.floor((need - has) / pt), need - has], 'Let x = the number of right answers.', `${has} + ${pt}x ≥ ${need}`, [`${pt}x ≥ ${need - has}`, `x ≥ ${d2((need - has) / pt)}`, `x = ${k} | Round up: fewer is not enough.`], '"At least" means ≥. Here you round up.') },
  names => { const who = pick(names), s = pick([40, 50, 60, 75]), G = rand(10, 30) * 50, h = rand(1, 6) * 50, k = Math.ceil((G - h) / s); return iw(`save${s}${G}${h}`, `${who} has ₱${h} and saves ₱${s} every week. ${who} wants at least ₱${G} for a school trip. At least how many weeks must ${who} save?`, k, [k - 1, Math.ceil(G / s), k + 1], 'Let x = the number of weeks.', `${h} + ${s}x ≥ ${G}`, [`${s}x ≥ ${G - h}`, `x ≥ ${d2((G - h) / s)}`, `x = ${k} | Round up to a whole week.`], 'Money now + savings must reach the goal. Round up.') },
  () => { const W = pick([600, 800, 1000]), d = rand(60, 90), b = pick([20, 30, 40]), k = Math.floor((W - d) / b); return iw(`lift${W}${d}${b}`, `A service elevator can carry at most ${W} kg. A worker who weighs ${d} kg rides with boxes of ${b} kg each. At most how many boxes can go with the worker?`, k, [k + 1, Math.floor(W / b), k - 1], 'Let x = the number of boxes.', `${d} + ${b}x ≤ ${W}`, [`${b}x ≤ ${W - d}`, `x ≤ ${d2((W - d) / b)}`, `x = ${k} | Round down.`], 'Worker + boxes must be at most the limit.') },
  () => { const f = pick([13, 15, 18]), T = rand(30, 80) * 10 + rand(1, 9), k = Math.ceil(T / f); return iw(`jeep${f}${T}`, `A jeepney driver gets ₱${f} from each passenger. He needs at least ₱${T} today for the boundary and fuel. At least how many passengers does he need?`, k, [k - 1, Math.floor(T / f) === k ? k + 1 : Math.floor(T / f), k + 1], 'Let x = the number of passengers.', `${f}x ≥ ${T}`, [`x ≥ ${d2(T / f)}`, `x = ${k} | Round up.`], '"At least" means ≥. Round up.') },
  names => { const who = pick(names), c = pick([15, 20, 25, 30]), B = c * rand(3, 9) + rand(1, c - 1), k = Math.floor(B / c); return iw(`data${c}${B}`, `${who} has ₱${B} of load. A one-day data promo costs ₱${c}. At most how many days of data can ${who} buy?`, k, [k + 1, k - 1, B - c], 'Let x = the number of days.', `${c}x ≤ ${B}`, [`x ≤ ${d2(B / c)}`, `x = ${k} | Round down.`], 'Total cost at most the load: round down.') },
]

// ---------- Lines and angles ----------

const deg = (v: number) => `${v}°`
type Rel = { name: string; same: boolean }
const REL: Record<string, Rel> = {
  '1-4': { name: 'vertical angles', same: true }, '2-3': { name: 'vertical angles', same: true }, '5-8': { name: 'vertical angles', same: true }, '6-7': { name: 'vertical angles', same: true },
  '1-2': { name: 'a linear pair', same: false }, '1-3': { name: 'a linear pair', same: false }, '2-4': { name: 'a linear pair', same: false }, '3-4': { name: 'a linear pair', same: false },
  '5-6': { name: 'a linear pair', same: false }, '5-7': { name: 'a linear pair', same: false }, '6-8': { name: 'a linear pair', same: false }, '7-8': { name: 'a linear pair', same: false },
  '1-5': { name: 'corresponding angles', same: true }, '2-6': { name: 'corresponding angles', same: true }, '3-7': { name: 'corresponding angles', same: true }, '4-8': { name: 'corresponding angles', same: true },
  '3-6': { name: 'alternate interior angles', same: true }, '4-5': { name: 'alternate interior angles', same: true },
  '1-8': { name: 'alternate exterior angles', same: true }, '2-7': { name: 'alternate exterior angles', same: true },
  '3-5': { name: 'same-side interior angles', same: false }, '4-6': { name: 'same-side interior angles', same: false },
}
const relOf = (a: number, b: number) => REL[`${Math.min(a, b)}-${Math.max(a, b)}`]
const angVal = (i: number, phi: number) => ([2, 3, 6, 7].includes(i) ? phi : 180 - phi)

export const angles: Record<string, Gen> = {
  comp() {
    const a = rand(12, 78)
    return { key: 'c' + a, q: 'The two angles together make a right angle. Find the missing angle, in degrees.', fig: { t: 'pair', kind: 'comp', a: 90 - a, la: '?', lb: deg(a) }, figAll: true, answer: 90 - a, typed: true, wrong: [180 - a, a, 90 + a], steps: ['The angles are complementary. | Complementary angles add to 90°.', `? = 90° − ${a}°`, `= ${90 - a}°`], hint: 'A right angle is 90°.' }
  },
  supp() {
    let a = rand(20, 160)
    if (a === 90) a = 100
    return { key: 's' + a, q: 'The two angles sit on a straight line. Find the missing angle, in degrees.', fig: { t: 'pair', kind: 'supp', a: 180 - a, la: '?', lb: deg(a) }, figAll: true, answer: 180 - a, typed: true, wrong: [90 - a > 0 ? 90 - a : 360 - a, a, 360 - a], steps: ['The angles are supplementary. | Angles on a straight line add to 180°.', `? = 180° − ${a}°`, `= ${180 - a}°`], hint: 'A straight angle is 180°.' }
  },
  vert() {
    const a = rand(25, 80), i = rand(0, 3), j = (i + rand(1, 3)) % 4
    const val = (k: number) => (k % 2 === 0 ? a : 180 - a)
    const labels = ['', '', '', '']
    labels[i] = deg(val(i)); labels[j] = '?'
    const opposite = (i + 2) % 4 === j
    return {
      key: `v${a}${i}${j}`, q: 'Two lines cross. Find the angle marked ?, in degrees.', fig: { t: 'cross', a, labels }, figAll: true, answer: val(j), typed: true, wrong: [opposite ? 180 - val(i) : val(i), 90 - a, 360 - val(i)],
      steps: opposite ? ['The two angles are vertical angles. | They face each other across the crossing.', 'Vertical angles are equal.', `? = ${val(i)}°`] : ['The two angles form a linear pair. | They sit side by side on a straight line.', `? = 180° − ${val(i)}°`, `= ${val(j)}°`],
      hint: 'Angles opposite each other are equal. Angles side by side on a line add to 180°.',
    }
  },
  parallel() {
    const phi = pick([rand(35, 75), rand(105, 145)])
    const named = Object.keys(REL).filter(k => !REL[k].name.startsWith('a linear') && !REL[k].name.startsWith('vertical'))
    const [g, t] = shuffle(pick(named).split('-').map(Number))
    const gv = angVal(g, phi), tv = angVal(t, phi), r = relOf(g, t)
    return {
      key: `p${phi}${g}${t}`, q: `The two lines are parallel. Angle ${g} is ${gv}°. What is angle ${t}, in degrees?`, fig: { t: 'par', phi, labels: { [g]: deg(gv), [t]: '?' } }, figAll: true, answer: tv, typed: true, wrong: [180 - tv, gv === tv ? 90 - gv : gv, 360 - gv].filter(v => v > 0),
      steps: [`Angles ${g} and ${t} are ${r.name}.`, r.same ? `${r.name.charAt(0).toUpperCase() + r.name.slice(1)} are equal when the lines are parallel.` : 'Same-side interior angles add to 180° when the lines are parallel.', r.same ? `Angle ${t} = ${gv}°` : `Angle ${t} = 180° − ${gv}° = ${tv}°`],
      hint: 'Is the angle the same size, or does it make 180° with the given one? Look: one acute and one obtuse add to 180°.',
    }
  },
  name() {
    const phi = pick([rand(40, 70), rand(110, 140)])
    const named = Object.keys(REL).filter(k => !REL[k].name.startsWith('a linear'))
    const [g, t] = pick(named).split('-').map(Number)
    const r = relOf(g, t)
    const labels: Record<number, string> = {}
    for (let i = 1; i <= 8; i++) labels[i] = String(i)
    const all = ['corresponding angles', 'alternate interior angles', 'alternate exterior angles', 'same-side interior angles', 'vertical angles']
    return {
      key: `nm${g}${t}`, q: `The two lines are parallel. What are angles ${g} and ${t} called?`, fig: { t: 'par', phi, labels }, figAll: true, answer: r.name, wrong: shuffle(all.filter(x => x !== r.name)),
      steps: [`Angle ${g} is ${pos(g)}. Angle ${t} is ${pos(t)}.`, `So they are ${r.name}.`, r.same ? 'They are equal.' : 'They add to 180°.'],
      hint: 'Interior: between the parallel lines. Alternate: on opposite sides of the transversal. Corresponding: in the same position at each crossing.',
    }
  },
  algebra() {
    const kind = pick(['comp', 'supp', 'vert', 'alt'])
    const x = kind === 'comp' ? rand(3, 15) : rand(5, 25), p1 = rand(1, 3)
    let p2 = rand(1, 3)
    const total = kind === 'comp' ? 90 : kind === 'supp' ? 180 : 0
    let q1: number, q2: number
    if (total) {
      const A = rand(Math.max(15, p1 * x - 10), total - 15)
      q1 = A - p1 * x
      q2 = total - A - p2 * x
    } else {
      if (p2 === p1) p2 = p1 + 1
      const A = rand(30, 150)
      q1 = A - p1 * x; q2 = A - p2 * x
    }
    const e1 = `(${terms([[p1, 'x'], [q1, '']])})°`, e2 = `(${terms([[p2, 'x'], [q2, '']])})°`
    const what = kind === 'comp' ? 'are complementary' : kind === 'supp' ? 'are supplementary' : kind === 'vert' ? 'are vertical angles' : 'are alternate interior angles on parallel lines'
    const eq = total ? `${terms([[p1, 'x'], [q1, '']])} + ${terms([[p2, 'x'], [q2, '']])} = ${total}` : `${terms([[p1, 'x'], [q1, '']])} = ${terms([[p2, 'x'], [q2, '']])}`
    const sol = total ? solveSteps(p1 + p2, q1 + q2, total) : solveSteps(p1 - p2, q1 - q2, 0)
    return {
      key: `al${kind}${e1}${e2}`, q: `Two angles measure ${e1} and ${e2}. The angles ${what}. Find x.`, answer: x, typed: true, wrong: [total ? (total - q1 + q2) / (p1 + p2) : (q2 + q1) / (p1 - p2), x + p1, total ? total / (p1 + p2) : -x].filter(v => Number.isInteger(v) && v !== x),
      steps: [`${eq} | ${total ? `They add to ${total}°.` : 'They are equal.'}`, total ? `${terms([[p1 + p2, 'x'], [q1 + q2, '']])} = ${total} | Combine like terms.` : `${terms([[p1 - p2, 'x'], [q1 - q2, '']])} = 0 | Move everything to one side.`, ...sol],
      hint: total ? `Add the two expressions and set the sum to ${total}.` : 'Set the two expressions equal.',
    }
  },
  ratio() {
    const total = pick([90, 180])
    const pairs = total === 90 ? [[1, 2], [1, 4], [2, 3], [1, 5], [4, 5], [2, 7], [1, 8]] : [[1, 2], [1, 3], [2, 3], [1, 5], [4, 5], [3, 7], [7, 11], [5, 13], [4, 11], [1, 11]]
    const [m, k] = pick(pairs)
    const part = total / (m + k)
    return {
      key: `r${total}${m}${k}`, q: `Two ${total === 90 ? 'complementary' : 'supplementary'} angles are in the ratio ${m} : ${k}. What is the larger angle, in degrees?`, answer: part * k, typed: true, wrong: [part * m, part, (total / k) * m, total - part],
      steps: [`Let the angles be ${m === 1 ? '' : m}x and ${k}x.`, `${m === 1 ? '' : m}x + ${k}x = ${total} | ${total === 90 ? 'Complementary' : 'Supplementary'} angles add to ${total}°.`, `${m + k}x = ${total}`, `x = ${part}`, `Larger angle = ${k}x = ${part * k}°`],
      hint: `Write the angles as ${m === 1 ? "" : m}x and ${k}x. They add to ${total}°.`,
    }
  },
}
function pos(i: number) {
  const top = i <= 4 ? 'at the top line' : 'at the bottom line'
  const k = (i - 1) % 4
  return `${k < 2 ? 'above' : 'below'} the line, ${k % 2 ? 'right' : 'left'} of the transversal, ${top}`
}

// ---------- Mean, median, mode ----------

const CONTEXTS = [
  { what: "quiz scores (out of 20)", lo: 8, hi: 20 },
  { what: 'kilos of rice sold each day at a palengke stall', lo: 12, hi: 45 },
  { what: 'rainfall, in mm, on days in typhoon season', lo: 5, hi: 60 },
  { what: 'passengers on each jeepney trip', lo: 8, hi: 22 },
  { what: 'heights of seedlings in a science project, in cm', lo: 4, hi: 18 },
  { what: 'eggs collected each day on a backyard farm', lo: 6, hi: 20 },
  { what: 'coconuts harvested from each tree', lo: 10, hi: 40 },
  { what: 'minutes it took to walk to school', lo: 5, hi: 35 },
]
const list = (d: number[]) => d.join(', ')
const sortedSteps = (d: number[]) => `In order: ${list([...d].sort((x, y) => x - y))} | Always sort the data first.`
const meanOf = (d: number[]) => d.reduce((x, y) => x + y, 0) / d.length
function medianOf(d: number[]) { const s = [...d].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
function dataWithMean(k: number, lo: number, hi: number): number[] {
  for (;;) {
    const d = Array.from({ length: k - 1 }, () => rand(lo, hi))
    const m = Math.round((d.reduce((x, y) => x + y, 0) + rand(lo, hi)) / k)
    const last = m * k - d.reduce((x, y) => x + y, 0)
    if (last >= lo && last <= hi) return shuffle([...d, last])
  }
}

export const stats: Record<string, Gen> = {
  mean(names) {
    const c = pick(CONTEXTS), d = dataWithMean(rand(5, 7), c.lo, c.hi), m = meanOf(d), sum = d.reduce((x, y) => x + y, 0)
    return { key: 'mean' + list(d), q: `${pick(names)} recorded these ${c.what}. What is the mean?`, show: list(d), answer: m, typed: true, wrong: [medianOf(d), sum / (d.length - 1), m + 1, m - 1].filter(Number.isInteger), steps: [`Sum = ${d.join(' + ')} = ${sum}`, `There are ${d.length} values.`, `Mean = ${sum} ÷ ${d.length} = ${m}`], hint: 'Add all the values, then divide by how many there are.' }
  },
  median(names) {
    const c = pick(CONTEXTS), k = pick([5, 6, 7, 8]), d = Array.from({ length: k }, () => rand(c.lo, c.hi))
    const md = medianOf(d), s = [...d].sort((x, y) => x - y), mid = k >> 1
    return {
      key: 'med' + list(d), q: `${pick(names)} recorded these ${c.what}. What is the median?`, show: list(d), answer: md, typed: true, wrong: [d[mid], Math.round(meanOf(d) * 10) / 10, (s[0] + s[k - 1]) / 2, k % 2 ? s[mid + 1] : s[mid]],
      steps: [sortedSteps(d), k % 2 ? `The middle value (number ${mid + 1} of ${k}) is ${s[mid]}.` : `Two middle values: ${s[mid - 1]} and ${s[mid]}. | With an even number of values, take the mean of the middle two.`, ...(k % 2 ? [] : [`(${s[mid - 1]} + ${s[mid]}) ÷ 2 = ${md}`]), `Median = ${md}`],
      hint: k % 2 ? 'Sort the data first, then find the middle value.' : 'Sort first. With an even number of values, the median is halfway between the two middle ones.',
    }
  },
  mode(names) {
    const c = pick(CONTEXTS), k = rand(7, 9)
    const vals = shuffle(Array.from({ length: c.hi - c.lo + 1 }, (_, i) => c.lo + i))
    const mo = vals[0], two = vals[1]
    const d = shuffle([mo, mo, mo, two, two, ...vals.slice(2, 2 + k - 5)])
    return { key: 'mode' + list(d), q: `${pick(names)} recorded these ${c.what}. What is the mode?`, show: list(d), answer: mo, typed: true, wrong: [3, two, Math.max(...d), medianOf(d)].filter(v => v !== mo), steps: [sortedSteps(d), `${mo} appears 3 times, more than any other value.`, `Mode = ${mo}`], hint: 'The mode is the value that appears most often, not how many times it appears.' }
  },
  range(names) {
    const c = pick(CONTEXTS), d = Array.from({ length: rand(5, 8) }, () => rand(c.lo, c.hi))
    const r = Math.max(...d) - Math.min(...d)
    return { key: 'rng' + list(d), q: `${pick(names)} recorded these ${c.what}. What is the range?`, show: list(d), answer: r, typed: true, wrong: [d[d.length - 1] - d[0], Math.max(...d), Math.max(...d) + Math.min(...d)].filter(v => v !== r), steps: [`Greatest = ${Math.max(...d)}, least = ${Math.min(...d)}`, `Range = ${Math.max(...d)} − ${Math.min(...d)} = ${r} | The range tells how spread out the data are.`], hint: 'Range = greatest value − least value.' }
  },
  missing() {
    const m = rand(12, 30), k = pick([4, 5, 6]), d = Array.from({ length: k - 1 }, () => m + rand(-8, 8))
    const last = m * k - d.reduce((x, y) => x + y, 0)
    if (last <= 0) return stats.missing([])
    return { key: `mis${m}${list(d)}`, q: `The mean of ${k} numbers is ${m}. ${k - 1} of them are ${list(d)}. What is the last number?`, answer: last, typed: true, wrong: [m, last + m, m * (k - 1) - d.reduce((x, y) => x + y, 0)].filter(v => v !== last), steps: [`Total of all ${k} = ${m} × ${k} = ${m * k} | Mean × count = total.`, `Total of the ${k - 1} given = ${d.join(' + ')} = ${d.reduce((x, y) => x + y, 0)}`, `Last number = ${m * k} − ${d.reduce((x, y) => x + y, 0)} = ${last}`], hint: 'Mean × how many = the total. Subtract the numbers you know.', tag: 'Entrance-test style' }
  },
  dots() {
    const what = pick(['siblings each learner has', 'times each learner rode a jeepney this week', 'books each learner read this month', 'pets in each household'])
    const lo = rand(0, 2), d = Array.from({ length: rand(9, 13) }, () => lo + Math.min(rand(0, 5), rand(0, 5)))
    const askMode = Math.random() < 0.5
    const counts: Record<number, number> = {}
    d.forEach(v => (counts[v] = (counts[v] ?? 0) + 1))
    const top = Math.max(...Object.values(counts)), modes = Object.keys(counts).filter(k => counts[+k] === top).map(Number)
    if (askMode && modes.length > 1) return stats.dots([])
    const ans = askMode ? modes[0] : medianOf(d)
    const s = [...d].sort((x, y) => x - y)
    return {
      key: 'dot' + s.join(',') + askMode, q: `The dot plot shows the number of ${what} in a class group. What is the ${askMode ? 'mode' : 'median'}?`, fig: { t: 'dots', data: d }, figAll: true, answer: ans, typed: true, wrong: askMode ? [top, medianOf(d), Math.max(...d)] : [Math.round(meanOf(d) * 10) / 10, modes[0], (s[0] + s[s.length - 1]) / 2],
      steps: askMode ? [`The tallest stack of dots is at ${ans}, with ${top} dots.`, `Mode = ${ans}`] : [`There are ${d.length} dots. | Each dot is one learner.`, `Read them in order: ${s.join(', ')}`, d.length % 2 ? `The middle one is number ${(d.length + 1) / 2}: ${ans}.` : `The middle two are ${s[d.length / 2 - 1]} and ${s[d.length / 2]}: halfway is ${ans}.`],
      hint: askMode ? 'The mode is where the stack is tallest.' : 'Count the dots, then find the middle one reading from left to right.',
    }
  },
  best() {
    const t = pick(BEST)
    return { key: 'best' + t.q.slice(0, 30), q: t.q, answer: t.a, wrong: ['mean', 'median', 'mode', 'range'].filter(x => x !== t.a), steps: [t.why, `Best choice: the ${t.a}.`], hint: 'Mode: the most common. Median: the middle, not pulled by one extreme value. Mean: the fair share of the total.' }
  },
}
const BEST = [
  { q: 'A shoe stall in the palengke wants to know which shoe size to order the most of. Which measure should it use?', a: 'mode', why: 'The stall needs the size that sells most often: that is the mode.' },
  { q: 'Most families in a barangay earn ₱12,000 to ₱18,000 a month, but one family earns ₱400,000. Which measure best describes a typical family\'s income?', a: 'median', why: 'One very large value pulls the mean up. The median is the middle value and is not pulled by it.' },
  { q: 'Five houses on a street cost ₱1.2 million, ₱1.5 million, ₱1.3 million, ₱1.4 million and ₱9 million. Which measure best describes a typical house price?', a: 'median', why: 'The ₱9 million house is far from the others, so the median describes the typical house better than the mean.' },
  { q: 'A class collected rice for typhoon victims, a different amount from each family. The teacher wants to know how much each family would get if all the rice were shared equally. Which measure is this?', a: 'mean', why: 'Sharing the total equally is exactly what the mean does: total ÷ number of families.' },
  { q: 'A survey asks learners their favourite fruit: mango, banana, guava or pineapple. Which measure can describe the most popular answer?', a: 'mode', why: 'The answers are words, not numbers, so only the mode (the most common answer) makes sense.' },
  { q: 'A school canteen wants to know which T-shirt size to stock for the intramurals. Which measure should it use?', a: 'mode', why: 'The size bought most often is the mode.' },
  { q: 'Ana\'s five quiz scores are 16, 17, 15, 18 and 16. She wants one number that would give the same total if all five scores were equal. Which measure is it?', a: 'mean', why: 'Total ÷ number of quizzes gives the score that, repeated five times, makes the same total: the mean.' },
  { q: 'The times to finish a fun run were close together, except one runner who stopped to help a friend and took 3 hours. Which measure best describes a typical time?', a: 'median', why: 'One extreme value pulls the mean, but not the median.' },
]

export const G7 = { integers, expressions, equations, inequalities, angles, stats }
