// Factors and multiples (Grade 4): factors of a number, multiples, prime and composite, the greatest common factor
// and the least common multiple, then word problems (sharing into the most bags, when two jeepneys meet again).
// Pictorial: lists of factors or multiples side by side, the common ones marked.
import { choices, engine46, fmt, gcd, lcm, near, pick, rand, range, shuffle, T, names2, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'factor' | 'notfactor' | 'multiple' | 'prime' | 'composite' | 'gcf' | 'lcm' | 'word'
interface Story { op: 'gcf' | 'lcm'; en: string }
export interface FactorsContent { kinds: Kind[]; cue: Record<string, string>; names: string[]; stories: Story[] }

export const factorsOf = (n: number) => range(n).map(i => i + 1).filter(i => n % i === 0)
export const isPrime = (n: number) => n > 1 && factorsOf(n).length === 2
const PRIMES = range(98).map(i => i + 2).filter(isPrime)
/** Odd composites that look prime: the usual traps. */
const TRAPS = [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 77, 81, 85, 87, 91, 93, 95]
const RICH_N = range(60).map(i => i + 12).filter(n => factorsOf(n).length >= 6)

/** Two numbers whose greatest common factor is g. */
function gcfPair(lo = 2, hi = 12, max = 100): [number, number, number] {
  for (;;) {
    const g = rand(lo, hi), p = rand(1, 9), q = rand(2, 9)
    if (p < q && gcd(p, q) === 1 && g * q <= max && g * p > 1) return [g * p, g * q, g]
  }
}
/** Two numbers whose least common multiple is small enough to list. */
function lcmPair(lo = 2, hi = 15, max = 120): [number, number, number] {
  for (;;) {
    const a = rand(lo, hi), b = rand(lo, hi)
    const l = lcm(a, b)
    if (a < b && l <= max && l !== b) return [a, b, l]
  }
}

function make(skill: string, c: FactorsContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  const fil = c.cue[kind]
  if (kind === 'factor' || kind === 'notfactor') {
    const n = pick(RICH_N)
    const fs = factorsOf(n).filter(f => f > 1 && f < n)
    const non = range(n - 3).map(i => i + 2).filter(x => n % x !== 0)
    const yes = kind === 'factor'
    const ans = yes ? pick(fs) : pick(non.filter(x => x < n / 2 + 4))
    const wrong = yes ? shuffle(non).sort((x, y) => Math.abs(x - ans) - Math.abs(y - ans)).slice(0, 4) : shuffle(fs)
    const d: D46 = {
      kind, q: yes ? `Which number is a factor of ${n}?` : `Which number is NOT a factor of ${n}?`, fil,
      fig: { t: 'pairs', n }, hint: `A factor divides ${n} with nothing left over. Try ${n} ÷ each choice.`,
      steps: [`Factor pairs of ${n}: ${pairs(n).map(([a, b]) => `${a} × ${b}`).join(', ')}.`, `So the factors of ${n} are ${factorsOf(n).join(', ')}.`, yes ? `${ans} is on the list: ${n} ÷ ${ans} = ${n / ans}.` : `${ans} is not on the list: ${n} ÷ ${ans} leaves a remainder.`],
      v: { n },
    }
    return { skill, key: `${kind}${n}-${ans}`, answer: ans, options: choices(ans, wrong), data: d }
  }
  if (kind === 'multiple') {
    const k = rand(3, 12), m = rand(3, 12)
    const ans = k * m
    const wrong = [ans + 1, ans - 1, ans + 2, ans - 2, k + m, ans + k / 2].filter(x => Number.isInteger(x) && x % k !== 0)
    const d: D46 = { kind, q: `Which number is a multiple of ${k}?`, fil, fig: { t: 'mults', a: k, upto: ans + k }, hint: `Count by ${k}s: ${k}, ${2 * k}, ${3 * k}, … Which choice do you land on?`, steps: [`Multiples of ${k}: ${range(m + 1).map(i => fmt(k * (i + 1))).join(', ')}, …`, `${fmt(ans)} = ${k} × ${m}, so it is a multiple of ${k}.`], v: { k, m } }
    return { skill, key: `m${k}-${ans}`, answer: ans, options: choices(ans, shuffle(wrong)), data: d }
  }
  if (kind === 'prime' || kind === 'composite') {
    const p = kind === 'prime'
    const ans = p ? pick(PRIMES.filter(x => x > 10)) : pick(TRAPS)
    const pool = p ? [...shuffle(TRAPS), 1] : shuffle(PRIMES.filter(x => x > 10))
    const wrong = pool.sort((x, y) => Math.abs(x - ans) - Math.abs(y - ans)).slice(0, 4)
    const all = shuffle([ans, ...wrong.slice(0, 2)])
    const d: D46 = {
      kind, q: p ? 'Which number is prime?' : 'Which number is composite?', fil,
      hint: 'A prime number has exactly two factors: 1 and itself. A composite number has more. Try dividing by 2, 3, 5 and 7.',
      steps: [...all.map(x => x === 1 ? '1 has only one factor, so it is neither prime nor composite.' : isPrime(x) ? `${x}: only 1 × ${x}. Prime.` : `${x} = ${smallest(x)} × ${x / smallest(x)}. Composite.`)],
      v: {},
    }
    return { skill, key: `${kind}${ans}-${all.join()}`, answer: ans, options: all, data: d }
  }
  if (kind === 'gcf') {
    const [a, b, g] = gcfPair()
    const common = factorsOf(g)
    const wrong = [common.length > 1 ? common[common.length - 2] : 1, a, lcm(a, b), g * 2, 1, ...near(g)].filter(x => x !== g && x > 0)
    const d: D46 = { kind, q: `What is the greatest common factor (GCF) of ${a} and ${b}?`, fil, fig: { t: 'flists', a, b }, hint: `List the factors of ${a} and of ${b}. Find the biggest number on both lists.`, steps: [`Factors of ${a}: ${factorsOf(a).join(', ')}`, `Factors of ${b}: ${factorsOf(b).join(', ')}`, `Common factors: ${common.join(', ')}. The greatest is ${g}.`], v: { a, b } }
    return { skill, key: `g${a}-${b}`, answer: g, options: choices(g, wrong), data: d }
  }
  if (kind === 'lcm') {
    const [a, b, l] = lcmPair()
    const wrong = [a * b, 2 * l, gcd(a, b), b * 2 === l ? b * 3 : b * 2, l - a, ...near(l, a)].filter(x => x !== l && x > b)
    const d: D46 = { kind, q: `What is the least common multiple (LCM) of ${a} and ${b}?`, fil, fig: { t: 'mlists', a, b, upto: l + b }, hint: `Count by ${b}s until you reach a number that ${a} also goes into.`, steps: [`Multiples of ${a}: ${mults(a, l).join(', ')}`, `Multiples of ${b}: ${mults(b, l).join(', ')}`, `The first number on both lists is ${l}.`], v: { a, b } }
    return { skill, key: `l${a}-${b}`, answer: l, options: choices(l, wrong), data: d }
  }
  const si = rand(0, c.stories.length - 1)
  const s = c.stories[si]
  const [name] = names2(c.names)
  if (s.op === 'gcf') {
    const [a, b, g] = gcfPair(2, 12, 90)
    const common = factorsOf(g)
    const wrong = [common.length > 1 ? common[common.length - 2] : g + 1, a, lcm(a, b), g * 2, ...near(g)].filter(x => x !== g && x > 0)
    const d: D46 = { kind, q: T(s.en, { name, a, b }), fil: c.cue.gcf, fig: { t: 'flists', a, b }, hint: 'The groups must share both numbers with nothing left over: find the greatest common factor.', steps: [`Factors of ${a}: ${factorsOf(a).join(', ')}`, `Factors of ${b}: ${factorsOf(b).join(', ')}`, `The greatest factor on both lists is ${g}.`], v: { si } }
    return { skill, key: `wg${si}-${a}-${b}`, answer: g, options: choices(g, wrong), data: d }
  }
  const [a, b, l] = lcmPair(3, 15, 90)
  const wrong = [a * b, 2 * l, a + b, b * 2 === l ? b * 3 : b * 2, ...near(l, a)].filter(x => x !== l && x > b)
  const d: D46 = { kind, q: T(s.en, { name, a, b }), fil: c.cue.lcm, fig: { t: 'mlists', a, b, upto: l + b }, hint: 'Both things happen again together at a number on both lists: find the least common multiple.', steps: [`Multiples of ${a}: ${mults(a, l).join(', ')}`, `Multiples of ${b}: ${mults(b, l).join(', ')}`, `The first number on both lists is ${l}.`], v: { si } }
  return { skill, key: `wl${si}-${a}-${b}`, answer: l, options: choices(l, wrong), data: d }
}

const smallest = (n: number) => factorsOf(n).find(f => f > 1)!
const pairs = (n: number) => factorsOf(n).filter(f => f * f <= n).map(f => [f, n / f])
const mults = (k: number, upto: number) => range(Math.floor(upto / k)).map(i => k * (i + 1))

/** Lists of factors or multiples, one per line; the common ones are marked once the example is solved. */
function Lists({ rows, mark }: { rows: { label: string; xs: number[] }[]; mark?: number[] }) {
  return (
    <div class="m46-lists">
      {rows.map(r => (
        <p key={r.label}><b>{r.label}:</b> {r.xs.map((x, i) => <span key={i} class={mark?.includes(x) ? 'm46-chip on' : 'm46-chip'}>{x}</span>)}{r.label.startsWith('Multiples') && ' …'}</p>
      ))}
    </div>
  )
}

const Draw: Draw = ({ fig, solved }) => {
  if (fig.t === 'pairs') return solved ? <Lists rows={[{ label: `Factors of ${fig.n}`, xs: factorsOf(fig.n) }]} /> : null
  if (fig.t === 'mults') return <Lists rows={[{ label: `Multiples of ${fig.a}`, xs: mults(fig.a, Math.min(fig.upto, fig.a * 6)) }]} />
  if (fig.t === 'flists') {
    const A = factorsOf(fig.a), B = factorsOf(fig.b)
    return <Lists rows={[{ label: `Factors of ${fig.a}`, xs: A }, { label: `Factors of ${fig.b}`, xs: B }]} mark={solved ? A.filter(x => B.includes(x)) : undefined} />
  }
  if (fig.t === 'mlists') {
    const A = mults(fig.a, fig.upto), B = mults(fig.b, fig.upto)
    const first = A.find(x => B.includes(x))
    return <Lists rows={[{ label: `Multiples of ${fig.a}`, xs: A }, { label: `Multiples of ${fig.b}`, xs: B }]} mark={solved && first ? [first] : undefined} />
  }
  return null
}

export const factorsEngine = engine46({
  make,
  Draw,
  teach: () => [pick(['factor', 'prime']), 'gcf', 'lcm'],
  intro: () => ({
    title: 'Factors and multiples',
    lines: [
      'Put 12 bottle caps in equal rows. You can make 1 row of 12, 2 rows of 6, or 3 rows of 4. You cannot make 5 equal rows.',
      'So 1, 2, 3, 4, 6 and 12 are the factors of 12: they divide 12 with nothing left over.',
      'Multiples are what you say when you skip-count: the multiples of 4 are 4, 8, 12, 16, …',
      'A prime number has exactly two factors, 1 and itself (7 = 1 × 7). A composite number has more (9 = 3 × 3).',
    ],
    fig: { t: 'flists', a: 12, b: 18 },
  }),
  how: 'Answer each question. Sagutin ang bawat tanong.',
})
