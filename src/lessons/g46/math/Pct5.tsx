// Ratio and percent, first steps (Grade 5): ratio of two things in simplest form, sharing a total in a ratio with a bar
// model, percent as "out of 100" on a hundred grid, percent ↔ fraction and decimal, a friendly percent of a number
// (10%, 25%, 50%…) with the bar cut into equal units, and word problems.
import { Grid } from './Decimals'
import { Units } from './figs'
import { choices, engine46, fmt, fracWrong, fs, gcd, near, pick, r4, rand, shuffle, T, names2, type D46, type Draw, type F } from './kit'
import type { Item } from '../../parts'

type Kind = 'ratio' | 'ratiototal' | 'pctgrid' | 'pctconv' | 'pctof' | 'word'
interface Story { op: 'pctof' | 'ratio' | 'part' | 'whatpct'; en: string; money?: boolean; unit?: string; /** For ratio stories: the two things compared. */ x?: string; y?: string }
export interface Pct5Content { kinds: Kind[]; cue: Record<string, string>; names: string[]; pairs: [string, string][]; stories: Story[] }

const ratio = (a: number, b: number) => { const g = gcd(a, b); return `${a / g}:${b / g}` }
const FRIENDLY = [10, 20, 25, 50, 75, 30, 40, 60, 70, 80, 90]
/** Equal units for a percent bar: 25% → 4 units of 25%, 30% → 10 units of 10%. */
const unitsFor = (p: number) => 100 / gcd(p, 100)

interface Gen { ans: number | string; wrong: (number | string)[]; steps: string[]; hint: string; fig?: any; figTest?: boolean; suf?: string; key: string; vals: Record<string, string | number>; q?: string; big?: string }

function ratioGen(x: string, y: string, form?: 'xy' | 'yx' | 'xt'): Gen {
  let a: number, b: number
  do { a = rand(1, 12); b = rand(1, 12) } while (a === b)
  const f = form ?? pick(['xy', 'xy', 'yx', 'xt'] as const)
  const [p, q] = f === 'xy' ? [a, b] : f === 'yx' ? [b, a] : [a, a + b]
  const ans = ratio(p, q)
  const val = (s: string) => { const [m, n] = s.split(':').map(Number); return m / n }
  const cands = [ratio(q, p), ratio(a, a + b), ratio(b, a + b), ratio(a + b, b), ratio(p + 1, q), `${p}:${q + 1}`]
  const wrong = [...new Set(cands)].filter(w => Math.abs(val(w) - val(ans)) > 1e-9)
  const of = f === 'xt' ? `${x} to all the ${x} and ${y} together` : f === 'xy' ? `${x} to ${y}` : `${y} to ${x}`
  return {
    ans, wrong, key: `r${a}-${b}${f}`, vals: { a, b, x, y },
    q: `There are ${a} ${x} and ${b} ${y}. What is the ratio of ${of}, in simplest form?`,
    steps: [`The ratio of ${of} is ${p}:${q}.`, ...(gcd(p, q) > 1 ? [`Divide both by ${gcd(p, q)}: ${p}:${q} = ${ans}.`] : [`${p} and ${q} have no common factor, so ${ans} is in simplest form.`])],
    hint: f === 'xt' ? `First find how many in all: ${a} + ${b}. Write the part first, then the total.` : 'Write the numbers in the same order as the words, then divide both by their GCF.',
    fig: { t: 'cmp', x, y, a, b },
  }
}

function partGen(x: string, y: string): Gen {
  let a: number, b: number
  do { a = rand(1, 5); b = rand(1, 6) } while (a === b || gcd(a, b) > 1)
  const u = rand(2, 15), t = (a + b) * u
  const ask = pick(['x', 'y', 'diff'] as const)
  const ans = ask === 'x' ? a * u : ask === 'y' ? b * u : Math.abs(a - b) * u
  const wrong = [ask === 'x' ? b * u : a * u, u, t - u, ...(t % a === 0 ? [t / a] : []), ask === 'diff' ? t - ans : Math.abs(a - b) * u, ...near(ans, u)].filter(v => v > 0 && v !== ans)
  const what = ask === 'x' ? `How many ${x} are there?` : ask === 'y' ? `How many ${y} are there?` : `How many more ${a > b ? x : y} than ${a > b ? y : x} are there?`
  const units = ask === 'x' ? a : ask === 'y' ? b : Math.abs(a - b)
  return {
    ans, wrong, key: `p${a}-${b}-${u}${ask}`, vals: { a, b, t, x, y, what },
    q: `The ratio of ${x} to ${y} is ${a}:${b}. There are ${t} ${x} and ${y} in all. ${what}`,
    steps: [`Draw ${a} units for the ${x} and ${b} units for the ${y}: ${a + b} units in all.`, `${a + b} units = ${t}, so 1 unit = ${t} ÷ ${a + b} = ${u}.`, `${units} unit${units > 1 ? 's' : ''} = ${units} × ${u} = ${ans}.`],
    hint: `Count all the units in the bar model (${a} + ${b}), and find what 1 unit is worth.`,
    fig: { t: 'cmp', x, y, a, b, u, total: t },
  }
}

function pctOfGen(P?: number, whole?: [number, number]): Gen {
  const p = P ?? pick(FRIENDLY)
  const k = unitsFor(p)
  let w = k * rand(2, 20)
  if (whole) { const lo = Math.ceil(whole[0] / k), hi = Math.floor(whole[1] / k); w = k * rand(lo, Math.max(lo, hi)) }
  const ans = (w * p) / 100, one = w / k
  return {
    ans, wrong: [one, w - ans, p, r4((w * p) / 10), ans + one, ...near(ans, one)].filter(v => v > 0 && v !== ans && Number.isInteger(v)), key: `o${p}-${w}`, vals: { p, t: w },
    big: `${p}% of ${fmt(w)} = ?`,
    steps: [`100% is ${fmt(w)}. Cut it into ${k} equal units of ${100 / k}%.`, `1 unit = ${fmt(w)} ÷ ${k} = ${fmt(one)}.`, `${p}% is ${(p * k) / 100} unit${(p * k) / 100 > 1 ? 's' : ''}: ${(p * k) / 100} × ${fmt(one)} = ${fmt(ans)}.`],
    hint: `${p}% means ${p} out of every 100. Cut the whole into ${k} equal parts of ${100 / k}% each.`,
    fig: { t: 'pct', k, p, w },
  }
}

function make(skill: string, c: Pct5Content, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  let G: Gen, si = -1, money = false, unit: string | undefined, fil = c.cue[kind]
  const [x, y] = pick(c.pairs)
  if (kind === 'ratio') G = ratioGen(x, y)
  else if (kind === 'ratiototal') G = partGen(x, y)
  else if (kind === 'pctof') { G = pctOfGen(); G.q = 'Find the percent of the number.' }
  else if (kind === 'pctgrid') {
    const n = rand(1, 99)
    const rev = n % 10 && n > 9 ? (n % 10) * 10 + Math.floor(n / 10) : n + 10
    G = { ans: n, wrong: [100 - n, rev, n + 10, n - 10, ...near(n)].filter(v => v > 0 && v < 100), suf: '%', key: `g${n}`, vals: {}, q: 'The grid is 1 whole. What percent is shaded?', fig: { t: 'grid', n }, figTest: true, steps: [`The grid has 100 small squares, and ${n} are shaded.`, `${n} out of 100 = ${n}/100 = ${n}%.`], hint: 'Percent means "out of 100". Count the shaded squares: each full column is 10.' }
  } else if (kind === 'pctconv') {
    const type = pick(['frac', 'dec', 'from'] as const)
    if (type === 'from') {
      const d = pick([2, 4, 5, 10, 20, 25, 50]), n = rand(1, d - 1), p = (n * 100) / d
      G = { ans: p, wrong: [n, d, n * 10, 100 - p, r4(100 / d), ...near(p, 5)].filter(v => v !== p && v > 0 && v < 100), suf: '%', key: `f${n}/${d}`, vals: {}, q: 'Write the fraction as a percent.', big: `${n}/${d} = ?%`, steps: [`Make the denominator 100: multiply the top and bottom by ${100 / d}.`, `${n}/${d} = ${p}/100 = ${p}%`], hint: `How many ${d}s make 100? Multiply the top and bottom by that number.`, fig: { t: 'grid', n: p } }
    } else if (type === 'frac') {
      const p = pick([5, ...FRIENDLY])
      const f: F = [p, 100]
      G = { ans: fs(f), wrong: fracWrong(f, shuffle([[p, 10], [1, p], [p, 1000 > p ? 50 : 1], [p / 5, 10]] as F[]).filter(w => Number.isInteger(w[0]))), key: `c${p}`, vals: {}, q: 'Write the percent as a fraction in simplest form.', big: `${p}% = ?`, steps: [`${p}% = ${p}/100.`, `${p}/100 = ${fs(f)} in simplest form.`], hint: `Percent means out of 100: start with ${p}/100, then simplify.`, fig: { t: 'grid', n: p } }
    } else {
      const p = pick([5, 8, 12, 15, ...FRIENDLY, 35, 45, 65])
      const ans = p / 100
      G = { ans, wrong: [p / 10, p / 1000, p, r4(ans + 0.1)].filter(v => v !== ans), key: `d${p}`, vals: {}, q: 'Write the percent as a decimal.', big: `${p}% = ?`, steps: [`${p}% = ${p}/100 = ${p} hundredths.`, `${p} hundredths = ${fmt(ans)}.`], hint: 'Percent means hundredths: two places after the decimal point.', fig: { t: 'grid', n: p } }
    }
  } else {
    si = rand(0, c.stories.length - 1)
    const s = c.stories[si]
    fil = c.cue[s.op] ?? fil
    money = !!s.money
    unit = s.unit
    const [name, name2] = names2(c.names)
    if (s.op === 'ratio') G = ratioGen(s.x!, s.y!, 'xy')
    else if (s.op === 'part') G = partGen(s.x!, s.y!)
    else if (s.op === 'pctof') G = pctOfGen(undefined, money ? [100, 2000] : [20, 400])
    else {
      const t = pick([20, 25, 50, 10, 200]), n = rand(1, t - 1), ans = (n * 100) / t
      if (!Number.isInteger(ans)) return make(skill, c, force)
      G = { ans, wrong: [n, t - n, 100 - ans, ans + 10, ...near(ans, 5)].filter(v => v > 0 && v < 100 && v !== ans), suf: '%', key: `p${t}-${n}`, vals: { n, t }, steps: [`${n} out of ${t} = ${n}/${t}.`, `Make the denominator 100: ${n}/${t} = ${ans}/100 = ${ans}%.`], hint: `Write it as a fraction out of ${t}, then change it to a fraction out of 100.` }
    }
    const v: Record<string, string | number> = { ...G.vals, name, name2 }
    if (money && typeof v.t === 'number') v.t = '₱' + fmt(v.t)
    G.q = T(s.en, v)
    G.big = undefined
  }
  const d: D46 = { kind, q: G.q ?? '', fil, big: G.big, fig: G.fig, figTest: G.figTest, hint: G.hint, steps: G.steps, money, suf: G.suf, unit, v: { si } }
  const options = typeof G.ans === 'number' ? choices(G.ans, G.wrong as number[]) : choices(G.ans, G.wrong as string[])
  return { skill, key: (si >= 0 ? `w${si}` : kind) + G.key, answer: G.ans, options, data: d }
}

const Draw: Draw = ({ fig, solved }) => {
  if (!fig) return null
  if (fig.t === 'grid') return <Grid whole={0} n={fig.n} />
  if (fig.t === 'cmp') {
    const lab = fig.u ? (solved ? fmt(fig.u) : '') : ''
    return <Units whole={fig.total ? `${fmt(fig.total)} in all` : undefined} rows={[{ who: fig.x, n: fig.a, lab }, { who: fig.y, n: fig.b, lab, cls: 'p2' }]} />
  }
  if (fig.t === 'pct') {
    const on = (fig.p * fig.k) / 100
    return <Units whole={`100% = ${fmt(fig.w)}`} rows={[{ n: on, lab: solved ? fmt(fig.w / fig.k) : `${100 / fig.k}%`, more: fig.k - on, moreLab: fig.k - on ? `${100 / fig.k}%` : '' }]} />
  }
  return null
}

export const pct5Engine = engine46({
  make,
  Draw,
  teach: () => ['ratio', 'ratiototal', 'pctof'],
  intro: () => ({
    title: 'Comparing with ratio and percent',
    lines: [
      'Put 2 red bottle caps and 3 yellow ones on a table. For every 2 red there are 3 yellow: the ratio of red to yellow is 2:3.',
      'Add more in the same pattern (4 red, 6 yellow) and the ratio stays 2:3. A bar model shows each group as equal units.',
      'Percent means "out of 100". If 25 of 100 seats are taken, 25% are taken.',
      'To find 25% of 80, cut the bar for 80 into 4 equal units (each is 25%). One unit is 80 ÷ 4 = 20.',
    ],
    fig: { t: 'pct', k: 4, p: 25, w: 80 },
  }),
  how: 'Solve. Draw a bar model if it helps. Gumuhit ng bar model kung makakatulong.',
})
