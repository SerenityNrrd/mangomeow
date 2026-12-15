// College entrance readiness, numerical reasoning: number series, quick arithmetic and word problems,
// all done without a calculator. Every question is made from a rule and random numbers; the wrong choices
// come from the usual slips (using the wrong rule, the wrong base for a percent, adding speeds, and so on).
import type { Item } from '../parts'
import { shuffle } from '../parts'
import { build, M, nearFill, num, nz, opts, peso, pick, plain, Q, rint, twoNames } from './kit'

type Kind = 'series' | 'missing' | 'quick' | 'word'
const KINDS: Kind[] = ['series', 'series', 'missing', 'quick', 'quick', 'word', 'word', 'word']
const TAG: Record<Kind, string> = { series: 'Number series', missing: 'Number series', quick: 'Quick arithmetic', word: 'Word problem' }
type Unit = '' | '%' | '₱' | 'h' | 'km/h' | 'days' | 'yr'
interface D { kind: Kind; ask: string; seq?: (number | null)[]; steps: string[]; tip: string; unit: Unit; t: string }

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]

/** Six terms of a series made by one of several rules, with the rule in words and the slips a learner might make for the last term. */
function series(): { terms: number[]; rule: string; t: string; slips: number[] } {
  const r = rint(0, 8)
  if (r === 0) {
    const a = rint(1, 40), d = nz(-12, 12) * (Math.random() < 0.7 ? 1 : -1)
    const terms = Array.from({ length: 6 }, (_, i) => a + d * i)
    return { terms, t: 'arith', rule: `Add ${num(d)} each time.`, slips: [terms[5] + d, terms[5] + 1, terms[5] - 1, terms[4] - d] }
  }
  if (r === 1) {
    const ratio = pick([2, 2, 3]), a = ratio === 3 ? rint(1, 4) : rint(1, 9)
    const terms = Array.from({ length: 6 }, (_, i) => a * ratio ** i)
    return { terms, t: 'geom', rule: `Multiply by ${ratio} each time.`, slips: [terms[4] + (terms[4] - terms[3]), terms[5] * ratio, terms[4] * (ratio + 1), terms[5] + ratio] }
  }
  if (r === 2) {
    const a = rint(1, 20), d0 = rint(1, 5), k = pick([1, 2, 3])
    const terms = [a]
    for (let i = 0; i < 5; i++) terms.push(terms[i] + d0 + k * i)
    return { terms, t: 'incdiff', rule: `The amount added goes up by ${k} each time: +${d0}, +${d0 + k}, +${d0 + 2 * k}, …`, slips: [terms[4] + (terms[4] - terms[3]), terms[5] + k, terms[5] - k, terms[4] + d0 + 5 * k] }
  }
  if (r === 3) {
    const a = rint(1, 20), b = rint(30, 60), d1 = rint(2, 6), d2 = -rint(1, 5)
    const terms = [a, b, a + d1, b + d2, a + 2 * d1, b + 2 * d2]
    return { terms, t: 'alt', rule: `Two series take turns: ${a}, ${a + d1}, ${a + 2 * d1}, … (add ${d1}) and ${b}, ${b + d2}, … (subtract ${-d2}).`, slips: [a + 3 * d1, terms[4] + (terms[4] - terms[3]), b + 3 * d2, terms[5] + 1] }
  }
  if (r === 4) {
    const n = rint(1, 8), c = pick([0, 0, 1, -1, 2]), cube = Math.random() < 0.25 && n < 5
    const f = (k: number) => (cube ? k ** 3 : k * k) + c
    const terms = Array.from({ length: 6 }, (_, i) => f(n + i))
    return { terms, t: 'squares', rule: `${cube ? 'Cubes' : 'Squares'} of ${n}, ${n + 1}, ${n + 2}, …${c ? `, ${c > 0 ? 'plus' : 'minus'} ${Math.abs(c)}` : ''}.`, slips: [terms[4] + (terms[4] - terms[3]), f(n + 6), terms[5] + 1, terms[5] - 1] }
  }
  if (r === 5) {
    const a = rint(1, 6), b = rint(a, 9)
    const terms = [a, b]
    for (let i = 2; i < 6; i++) terms.push(terms[i - 1] + terms[i - 2])
    return { terms, t: 'fib', rule: 'Each term is the sum of the two before it.', slips: [terms[4] * 2, terms[4] + (terms[4] - terms[3]), terms[5] + 1, terms[5] - 1] }
  }
  if (r === 6) {
    const a = rint(1, 6), m = pick([2, 3]), p = rint(1, 5)
    const terms = [a]
    for (let i = 1; i < 6; i++) terms.push(i % 2 ? terms[i - 1] * m : terms[i - 1] + p)
    return { terms, t: 'ops', rule: `Take turns: multiply by ${m}, then add ${p}.`, slips: [terms[4] + p, terms[4] * m + p, terms[5] + 1, terms[4] * (m + 1)] }
  }
  if (r === 7) {
    const a = rint(1, 6), cc = pick([1, -1, 2, 3])
    const terms = [a]
    for (let i = 1; i < 6; i++) terms.push(terms[i - 1] * 2 + cc)
    return { terms, t: 'double', rule: `Double the term, then ${cc > 0 ? 'add' : 'subtract'} ${Math.abs(cc)}.`, slips: [terms[4] * 2, terms[4] + (terms[4] - terms[3]), terms[5] + 1, terms[5] - 1] }
  }
  const i0 = rint(0, PRIMES.length - 6)
  const terms = PRIMES.slice(i0, i0 + 6)
  return { terms, t: 'primes', rule: 'Prime numbers in order: each has no factors but 1 and itself.', slips: [terms[4] + 2, terms[5] + 2, terms[4] + (terms[4] - terms[3]), terms[5] - 2] }
}

interface W { ask: string; ans: number; wrong: number[]; steps: string[]; tip: string; unit: Unit; t: string }

/** Quick arithmetic: percents, fractions, ratios and averages done in the head. */
function quick(): W {
  const r = rint(0, 5)
  if (r === 0) {
    const p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75]), N = 20 * rint(2, 40)
    const ans = (p * N) / 100
    return { t: 'pct', ask: `What is ${p}% of ${num(N)}?`, ans, wrong: [(p * N) / 10, N - ans, ans * 2, ans + p], unit: '', steps: [`${p}% = [[${p}|100]]`, `${num(N)} × [[${p}|100]] = ${num(ans)}`, p % 10 === 0 ? `Shortcut: 10% of ${num(N)} is ${num(N / 10)}, so ${p}% is ${p / 10} × ${num(N / 10)} = ${num(ans)}.` : `Shortcut: 5% is half of 10%: ${num(N / 20)}. Build ${p}% from that.`], tip: 'Find 10% first (move the decimal point), then build the percent you need.' }
  }
  if (r === 1) {
    const b = pick([3, 4, 5, 6, 8]), a = pick([1, 2, 3, 5, 7].filter(x => x < b && (b % x !== 0 || x === 1))), k = rint(3, 25), N = b * k
    const ans = a * k
    return { t: 'frac', ask: `What is [[${a}|${b}]] of ${num(N)}?`, ans, wrong: [k, N - ans, (N * b) / a, ans + k], unit: '', steps: [`[[1|${b}]] of ${N} = ${N} ÷ ${b} = ${k}`, `[[${a}|${b}]] of ${N} = ${a} × ${k} = ${ans}`], tip: 'Divide by the bottom number, then multiply by the top number.' }
  }
  if (r === 2) {
    const A = pick([200, 250, 400, 500, 800, 1000]), c = pick([10, 20, 25, 40, -10, -20, -25]), B = A + (A * c) / 100
    const name = pick(['a sack of rice', 'a school bag', 'a bus ticket', 'a kilo of pork', 'a pair of shoes'])
    return { t: 'change', ask: `The price of ${name} went from ${peso(A)} to ${peso(B)}. By what percent did it ${c > 0 ? 'increase' : 'decrease'}?`, ans: Math.abs(c), wrong: [Math.round((Math.abs(B - A) / B) * 100), Math.abs(B - A), Math.abs(c) + 5, Math.abs(c) * 2], unit: '%', steps: [`Change: ${peso(Math.abs(B - A))}`, `Percent change = [[change|original]] × 100% = [[${Math.abs(B - A)}|${A}]] × 100%`, `= ${Math.abs(c)}%`], tip: 'Divide the change by the ORIGINAL price, not the new one.' }
  }
  if (r === 3) {
    const a = rint(1, 5), b = rint(a + 1, 9), k = pick([50, 100, 150, 200, 250, 300]), T = (a + b) * k
    const [x, y] = twoNames()
    return { t: 'ratio', ask: `${x} and ${y} share ${peso(T)} in the ratio ${a} : ${b}. How much does ${y} get?`, ans: b * k, wrong: [a * k, T / 2, Math.round((T * b) / a), b * k + k], unit: '₱', steps: [`Total parts: ${a} + ${b} = ${a + b}`, `One part: ${peso(T)} ÷ ${a + b} = ${peso(k)}`, `${y}: ${b} parts × ${peso(k)} = ${peso(b * k)}`], tip: 'Add the parts of the ratio, find one part, then multiply.' }
  }
  if (r === 4) {
    const n = rint(3, 6), m1 = rint(10, 40), up = nz(-4, 5)
    const x = (n + 1) * (m1 + up) - n * m1
    if (x <= 0) return quick()
    return { t: 'avg', ask: `The average of ${n} numbers is ${m1}. When one more number is added, the average becomes ${m1 + up}. What number was added?`, ans: x, wrong: [m1 + up, (n + 1) * (m1 + up), x + up, m1 + up * n], unit: '', steps: [`Sum of the ${n} numbers: ${n} × ${m1} = ${n * m1}`, `Sum of all ${n + 1} numbers: ${n + 1} × ${m1 + up} = ${(n + 1) * (m1 + up)}`, `Number added: ${(n + 1) * (m1 + up)} − ${n * m1} = ${x}`], tip: 'Work with totals: average × how many = total.' }
  }
  const off = pick([10, 20, 25, 40]), orig = pick([400, 600, 800, 1000, 1200, 2000]), sale = orig - (orig * off) / 100
  const thing = pick(['A pair of rubber shoes', 'An electric fan', 'A backpack', 'A rice cooker'])
  return { t: 'reverse', ask: `${thing} costs ${peso(sale)} after a ${off}% discount. What was the original price?`, ans: orig, wrong: [sale + (sale * off) / 100, sale + off, Math.round(sale / (1 + off / 100)), orig + 100], unit: '₱', steps: [`After a ${off}% discount you pay ${100 - off}% of the original.`, `${100 - off}% of the original = ${peso(sale)}`, `Original = ${peso(sale)} ÷ ${(100 - off) / 100} = ${peso(orig)}`], tip: `The sale price is ${100 - off}% of the original. Adding ${off}% of the sale price back is not the same.` }
}

/** Twelve kinds of word problem. */
function word(): W {
  const [A, B] = twoNames()
  const r = rint(0, 11)
  if (r === 0) {
    const [x, y, t] = pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [6, 3, 2], [12, 4, 3], [5, 20, 4], [9, 18, 6]])
    const job = pick(['paint a classroom', 'harvest a small rice field', 'clean the school garden', 'sort the barangay relief goods'])
    return { t: 'work', ask: `${A} can ${job} in ${x} hours. ${B} can do it in ${y} hours. Working together, how many hours will it take?`, ans: t, wrong: [(x + y) / 2, x + y, Math.abs(x - y), t + 1], unit: 'h', steps: [`In 1 hour, ${A} does [[1|${x}]] of the job and ${B} does [[1|${y}]].`, `Together: [[1|${x}]] + [[1|${y}]] = [[${x + y}|${x * y}]] = [[1|${t}]] of the job each hour.`, `So the whole job takes ${t} hours.`], tip: 'Add the parts of the job done in one hour, not the hours.' }
  }
  if (r === 1) {
    for (;;) {
      const m = rint(3, 5), n = rint(2, m - 1), k = rint(2, 12)
      const b = (k * (n - 1)) / (m - n)
      if (!Number.isInteger(b) || b < 2 || b > 20) continue
      return { t: 'age', ask: `${A} is ${m} times as old as ${B}. In ${k} years, ${A} will be ${n} times as old as ${B}. How old is ${B} now?`, ans: b, wrong: [m * b, b + k, k, b * n], unit: 'yr', steps: [`Let ${B}'s age be b. Then ${A} is ${m}b.`, `In ${k} years: ${m}b + ${k} = ${n}(b + ${k})`, `${m}b + ${k} = ${n}b + ${n * k}, so ${m - n}b = ${n * k - k} and b = ${b}`], tip: 'Write both ages with one letter, then write the "in k years" sentence as an equation.' }
    }
  }
  if (r === 2) {
    const v = pick([40, 50, 60, 80]), t = rint(2, 6), d = v * t
    const route = pick(['from Manila to a town in Pampanga', 'from Davao City to a town in Bukidnon', 'from Cebu City to a port in the north', 'from Iloilo City to a town in Capiz'])
    return { t: 'speed', ask: `A bus travels ${route}, ${d} km, at an average speed of ${v} km/h. How many hours does the trip take?`, ans: t, wrong: [t + 2, t + 1, v / t, t - 1].filter(x => x > 0), unit: 'h', steps: ['time = [[distance|speed]]', `time = [[${d}|${v}]] = ${t} hours`], tip: 'Time = distance ÷ speed.' }
  }
  if (r === 3) {
    const [v1, v2, avg] = pick([[60, 40, 48], [30, 60, 40], [40, 60, 48], [20, 30, 24], [60, 90, 72], [45, 90, 60]])
    return { t: 'avgspeed', ask: `${A} drives to a town at ${v1} km/h and comes back on the same road at ${v2} km/h. What is the average speed for the whole round trip?`, ans: avg, wrong: [(v1 + v2) / 2, v1 + v2, Math.abs(v1 - v2), avg + 2], unit: 'km/h', steps: [`Pick a distance both speeds divide into, say ${(v1 * v2) / gcd(v1, v2)} km each way.`, `Time there: [[${(v1 * v2) / gcd(v1, v2)}|${v1}]] = ${v2 / gcd(v1, v2)} h. Time back: [[${(v1 * v2) / gcd(v1, v2)}|${v2}]] = ${v1 / gcd(v1, v2)} h.`, `Average speed = [[total distance|total time]] = [[${(2 * v1 * v2) / gcd(v1, v2)}|${(v1 + v2) / gcd(v1, v2)}]] = ${avg} km/h. It is not the plain average of the speeds, because more time is spent at the slower speed.`], tip: 'Average speed = total distance ÷ total time. Do not just average the two speeds.' }
  }
  if (r === 4) {
    const n = rint(12, 30), ten = rint(3, n - 3), total = 5 * (n - ten) + 10 * ten
    return { t: 'coins', ask: `${A} has ${n} coins, all ₱5 and ₱10 coins, worth ${peso(total)} in all. How many ₱10 coins are there?`, ans: ten, wrong: [n - ten, total / 10, ten + 1, Math.round(total / 15)], unit: '', steps: [`If all ${n} were ₱5 coins: ${n} × 5 = ${peso(5 * n)}.`, `The extra ${peso(total - 5 * n)} comes from ₱10 coins, each worth ₱5 more.`, `₱10 coins: ${total - 5 * n} ÷ 5 = ${ten}`], tip: 'Pretend all the coins are the smaller kind, then see how much is missing.' }
  }
  if (r === 5) {
    const even = Math.random() < 0.5, a = even ? 2 * rint(5, 40) : rint(10, 80), step = even ? 2 : 1, S = 3 * a + 3 * step
    return { t: 'consec', ask: `The sum of three consecutive ${even ? 'even ' : ''}integers is ${S}. What is the largest of them?`, ans: a + 2 * step, wrong: [a, a + step, S / 3 + 1, a + 3 * step].filter(x => x !== a + 2 * step), unit: '', steps: [`The middle one is the average: ${S} ÷ 3 = ${a + step}`, `The three are ${a}, ${a + step}, ${a + 2 * step}.`, `Largest: ${a + 2 * step}`], tip: 'The middle number of consecutive integers is the sum ÷ 3.' }
  }
  if (r === 6) {
    const P = pick([500, 800, 1000, 1200, 2000]), d1 = pick([10, 20, 25]), d2 = pick([10, 20])
    const ans = (P * (100 - d1) * (100 - d2)) / 10000
    if (!Number.isInteger(ans)) return word()
    return { t: 'discount', ask: `A store sells an item for ${peso(P)}. It takes ${d1}% off, then another ${d2}% off the new price. What is the final price?`, ans, wrong: [(P * (100 - d1 - d2)) / 100, P - d1 - d2, (P * (100 - d1)) / 100, ans + 10], unit: '₱', steps: [`After ${d1}% off: ${peso(P)} × ${(100 - d1) / 100} = ${peso((P * (100 - d1)) / 100)}`, `After ${d2}% off that: ${peso((P * (100 - d1)) / 100)} × ${(100 - d2) / 100} = ${peso(ans)}`, `Two discounts of ${d1}% and ${d2}% are not the same as ${d1 + d2}% off.`], tip: 'Take the second discount from the new price, not the first price.' }
  }
  if (r === 7) {
    const cost = pick([40, 50, 80, 100, 120, 200, 250]), p = pick([10, 20, 25, 40, 50]), sell = cost + (cost * p) / 100
    return { t: 'profit', ask: `${A} buys bags of chicharon at ${peso(cost)} each and sells them at ${peso(sell)} each. What is the profit as a percent of the cost?`, ans: p, wrong: [Math.round(((sell - cost) / sell) * 100), sell - cost, p + 5, p * 2], unit: '%', steps: [`Profit per bag: ${peso(sell)} − ${peso(cost)} = ${peso(sell - cost)}`, `Percent profit = [[profit|cost]] × 100% = [[${sell - cost}|${cost}]] × 100% = ${p}%`], tip: 'Profit percent is based on the cost price.' }
  }
  if (r === 8) {
    const a = rint(2, 5), b = rint(a + 1, 8), k = rint(3, 9), T = (a + b) * k
    return { t: 'ratio', ask: `The ratio of boys to girls in a section is ${a} : ${b}. There are ${T} learners. How many are girls?`, ans: b * k, wrong: [a * k, T - a, T / 2, b * k + k].filter(x => Number.isInteger(x)), unit: '', steps: [`${a} + ${b} = ${a + b} parts`, `One part = ${T} ÷ ${a + b} = ${k}`, `Girls: ${b} × ${k} = ${b * k}`], tip: 'Add the ratio parts, find one part, then multiply.' }
  }
  if (r === 9) {
    const [w1, d1, w2] = pick([[6, 10, 15], [4, 12, 6], [8, 9, 12], [5, 12, 10], [10, 6, 15], [3, 20, 12], [12, 5, 6]])
    const d2 = (w1 * d1) / w2
    return { t: 'inverse', ask: `${w1} workers can build a classroom in ${d1} days. Working at the same rate, how many days will ${w2} workers take?`, ans: d2, wrong: [(d1 * w2) / w1, d1 + w1 - w2, d1 - (w2 - w1), d2 + 1].filter(x => x > 0 && Number.isInteger(x)), unit: 'days', steps: [`The job is ${w1} × ${d1} = ${w1 * d1} worker-days.`, `${w2} workers: ${w1 * d1} ÷ ${w2} = ${d2} days`, 'More workers, fewer days: this is inverse proportion.'], tip: 'More workers means fewer days. Find the total worker-days first.' }
  }
  if (r === 10) {
    const [x, y] = pick([[4, 6], [6, 8], [6, 9], [8, 12], [10, 15], [4, 10], [12, 18], [9, 12]])
    const l = (x * y) / gcd(x, y)
    return { t: 'lcm', ask: `A jeepney leaves the terminal every ${x} minutes and a bus every ${y} minutes. They leave together at 7:00 a.m. After how many minutes will they next leave together?`, ans: l, wrong: [x * y, x + y, gcd(x, y), l + x].filter(v => v !== l), unit: '', steps: [`Jeepney: ${[1, 2, 3, 4, 5].map(i => i * x).join(', ')}, …`, `Bus: ${[1, 2, 3, 4].map(i => i * y).join(', ')}, …`, `The first time in both lists is the LCM of ${x} and ${y}: ${l} minutes.`], tip: 'Find the least common multiple of the two times.' }
  }
  const k1 = pick([2, 3, 4, 5]), unit = pick([45, 52, 54, 60, 48]), k2 = rint(k1 + 1, 10)
  const item2 = pick(['kilos of rice', 'kilos of sugar', 'liters of cooking oil', 'kilos of galunggong'])
  return { t: 'unit', ask: `${k1} ${item2} cost ${peso(k1 * unit)}. At the same price, how much do ${k2} ${item2} cost?`, ans: k2 * unit, wrong: [k1 * unit + (k2 - k1), k1 * unit * k2, (k2 - k1) * unit, k2 * unit + unit], unit: '₱', steps: [`Price of 1: ${peso(k1 * unit)} ÷ ${k1} = ${peso(unit)}`, `${k2} × ${peso(unit)} = ${peso(k2 * unit)}`], tip: 'Find the price of one first.' }
}
function gcd(a: number, b: number): number { return b ? gcd(b, a % b) : a }

function make(skillId: string, c: any, want?: string): Item {
  const pool = ((c?.kinds as Kind[] | undefined) ?? KINDS).filter(k => KINDS.includes(k))
  const kind: Kind = KINDS.includes(want as Kind) ? (want as Kind) : pick(pool.length ? pool : KINDS)
  if (kind === 'series' || kind === 'missing') {
    const s = series()
    const hide = kind === 'series' ? 5 : rint(1, 4)
    const ans = s.terms[hide]
    const seq = s.terms.map((v, i) => (i === hide ? null : v))
    const slips = kind === 'series' ? s.slips : [ans + 1, ans - 1, s.terms[hide - 1] + (s.terms[hide + 1] - s.terms[hide - 1]) / 2, s.terms[hide + 1] + 1, ans + 2]
    return {
      skill: skillId, key: `${kind}:${s.terms.join(',')}:${hide}`, answer: ans, options: opts(ans, slips.filter(Number.isInteger), 4, nearFill(ans)),
      data: { kind, t: s.t, unit: '', ask: kind === 'series' ? 'Which number comes next?' : 'Which number is missing?', seq, steps: [`Look at how each term changes: ${s.terms.slice(1).map((v, i) => (seq[i] === null || seq[i + 1] === null ? '?' : `${v - s.terms[i] >= 0 ? '+' : '−'}${Math.abs(v - s.terms[i])}`)).join(', ')}`, `Rule: ${s.rule}`, `The ${kind === 'series' ? 'next' : 'missing'} term is ${num(ans)}.`], tip: 'Check the differences first. If they are not equal, look at the differences of the differences, ratios, or two series taking turns.' } satisfies D,
    }
  }
  const w = kind === 'quick' ? quick() : word()
  return {
    skill: skillId, key: `${kind}:${w.ask}`, answer: w.ans, options: opts(w.ans, shuffle(w.wrong.filter(x => Number.isFinite(x) && x > 0)), 4, nearFill(w.ans, w.ans > 100 ? 10 : 1)),
    data: { kind, t: w.t, unit: w.unit, ask: w.ask, steps: w.steps, tip: w.tip } satisfies D,
  }
}

export const numEngine = build({
  make: (skill, c, kind) => make(skill.id, c, kind),
  Body: ({ item }) => {
    const d = item.data as D
    return (
      <Q tag={TAG[d.kind]}>
        {d.seq && <p class="shs-seq" aria-label={d.seq.map(v => (v === null ? 'blank' : num(v))).join(', ')}>{d.seq.map((v, i) => <span key={i} class={v === null ? 'gap' : ''}>{v === null ? '?' : num(v)}</span>)}</p>}
        <p class="shs-stem"><M s={d.ask} /></p>
      </Q>
    )
  },
  steps: it => (it.data as D).steps,
  hint: it => (it.data as D).tip,
  text: it => { const d = it.data as D; return (d.seq ? d.seq.map(v => (v === null ? '___' : num(v))).join(', ') + '. ' : '') + plain(d.ask) },
  sheet: { how: 'No calculator. Write the answer.', blank: true },
  input: () => ({ type: 'number' }),
  show: (v, it) => {
    if (typeof v !== 'number') return v
    const u = (it.data as D).unit
    return u === '₱' ? peso(v) : u === '%' ? `${num(v)}%` : u === '' ? num(v) : u === 'yr' ? `${num(v)} years` : `${num(v)} ${u}`
  },
})
