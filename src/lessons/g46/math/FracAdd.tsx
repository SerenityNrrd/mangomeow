// Adding and subtracting fractions (Grade 4): like fractions, then unlike (one denominator a multiple of the other,
// and a few small pairs like halves and thirds), then mixed numbers with regrouping, then word problems.
// Pictorial: fraction strips, cut again into the common denominator once the example is solved.
import { Strips } from './figs'
import { add, choices, engine46, fracWrong, fs, gcd, lcm, names2, pick, rand, raw, simp, sub, T, type D46, type Draw, type F } from './kit'
import type { Item } from '../../parts'

type Kind = 'like' | 'unlike' | 'mixed' | 'word'
interface Story { op: 'add' | 'sub'; form: 'like' | 'unlike' | 'mixed'; en: string; unit: string }
export interface FracAddContent { kinds: Kind[]; cue: Record<string, string>; names: string[]; stories: Story[] }

const LIKE_D = [3, 4, 5, 6, 8, 10, 12]
const REL: [number, number][] = [[2, 4], [2, 6], [2, 8], [3, 6], [3, 9], [4, 8], [3, 12], [4, 12], [5, 10], [2, 10], [6, 12], [2, 3], [3, 4], [2, 5], [4, 6]]
const MIX_D = [2, 3, 4, 5, 6, 8]

/** A numerator below d that makes a fraction in simplest form. */
const top = (d: number, lo = 1, hi = d - 1) => { for (;;) { const n = rand(lo, hi); if (gcd(n, d) === 1) return n } }
/** A mixed number as shown: "2 3/4", or a plain fraction. */
const ms = (w: number, n: number, d: number) => (w ? `${w} ${n}/${d}` : `${n}/${d}`)

/** Lines that bring an answer to simplest form: 6/8 = 3/4, 9/8 = 1 1/8. */
function tidy(n: number, d: number): string[] {
  const out: string[] = []
  const g = gcd(n, d)
  if (g > 1) out.push(`${n}/${d} = ${n / g}/${d / g} (divide the top and bottom by ${g}).`)
  const [N, D] = simp([n, d])
  if (N > D && D > 1) out.push(`${N}/${D} is more than 1 whole: ${N}/${D} = ${fs([N, D])}.`)
  if (D === 1 && N !== n) out.push(`That is ${N} whole${N === 1 ? '' : 's'}.`)
  return out
}

interface Gen { f: F; g: F; ans: F; a: string; b: string; wrong: F[]; steps: string[]; rows: (solved: boolean) => any[]; hint: string; key: string }

function like(op: 'add' | 'sub'): Gen {
  const d = pick(LIKE_D)
  const a = op === 'add' ? rand(1, d - 1) : rand(2, d - 1)
  const b = op === 'add' ? rand(1, d - 1) : rand(1, a - 1)
  const n = op === 'add' ? a + b : a - b
  const f: F = [a, d], g: F = [b, d]
  const wrong: F[] = op === 'add' ? [[a + b, 2 * d], [a + b + 1, d], [a + b - 1, d], [a * b, d]] : [[a - b, 2 * d], [a + b, d], [a - b + 1, d], [a - b - 1, d]]
  return {
    f, g, ans: [n, d], a: raw(f), b: raw(g), wrong, key: `${a}${op}${b}/${d}`,
    steps: [`Both are cut into ${d} equal parts, so ${op === 'add' ? 'add' : 'subtract'} the numerators: ${a} ${op === 'add' ? '+' : '−'} ${b} = ${n}. Keep the denominator ${d}.`, `${a}/${d} ${op === 'add' ? '+' : '−'} ${b}/${d} = ${n}/${d}`, ...tidy(n, d)],
    hint: `The denominators are the same, so the parts are the same size. ${op === 'add' ? 'Add' : 'Subtract'} only the numerators.`,
    rows: s => [{ label: raw(f), n: a, d }, { label: raw(g), n: b, d, c: 1 }, ...(s ? [{ label: '= ' + fs([n, d]), n, d, c: 2 }] : [])],
  }
}

function unlike(op: 'add' | 'sub'): Gen {
  for (;;) {
    let [d1, d2] = pick(REL)
    if (Math.random() < 0.5) [d1, d2] = [d2, d1]
    let f: F = [top(d1), d1], g: F = [top(d2), d2]
    if (op === 'sub') { if (f[0] * g[1] === g[0] * f[1]) continue; if (f[0] / f[1] < g[0] / g[1]) [f, g] = [g, f] }
    ;[d1, d2] = [f[1], g[1]]
    const L = lcm(d1, d2), A = (f[0] * L) / d1, B = (g[0] * L) / d2
    const n = op === 'add' ? A + B : A - B
    const sign = op === 'add' ? '+' : '−'
    const conv = [d1 !== L ? `${raw(f)} = ${A}/${L}` : '', d2 !== L ? `${raw(g)} = ${B}/${L}` : ''].filter(Boolean).join(' and ')
    const wrong: F[] = op === 'add'
      ? [[f[0] + g[0], d1 + d2], [f[0] + g[0], L], [n + 1, L], [n - 1, L]]
      : [[Math.abs(f[0] - g[0]) || 1, Math.abs(d1 - d2) || L], [Math.abs(f[0] - g[0]) || 2, L], [n + 1, L], [n + 2, L]]
    return {
      f, g, ans: [n, L], a: raw(f), b: raw(g), wrong, key: `${raw(f)}${op}${raw(g)}`,
      steps: [`The denominators are ${d1} and ${d2}. Cut both into ${L} equal parts: ${conv}.`, `${A}/${L} ${sign} ${B}/${L} = ${n}/${L}`, ...tidy(n, L)],
      hint: `The parts are different sizes. First write both fractions with the denominator ${L}: multiply the top and bottom by the same number.`,
      rows: s => s ? [{ label: `${A}/${L}`, n: A, d: L }, { label: `${B}/${L}`, n: B, d: L, c: 1 }, { label: '= ' + fs([n, L]), n, d: L, c: 2 }] : [{ label: raw(f), n: f[0], d: d1 }, { label: raw(g), n: g[0], d: d2, c: 1 }],
    }
  }
}

function mixedGen(op: 'add' | 'sub'): Gen {
  const d = op === 'sub' ? pick(MIX_D.filter(x => x > 2)) : pick(MIX_D)
  const regroup = Math.random() < 0.6 && d > 2
  let w1: number, n1: number, w2: number, n2: number
  if (op === 'add') {
    w1 = rand(1, 5); w2 = rand(1, 4)
    n1 = top(d); n2 = top(d)
    if (regroup && n1 + n2 <= d) { n1 = d - 1; n2 = top(d, 1, d - 1) } // most of the time the parts make more than 1 whole
  } else {
    w1 = rand(2, 7); w2 = rand(1, w1 - 1)
    for (;;) { n1 = top(d); n2 = top(d); if (regroup ? n1 < n2 : n1 > n2) break }
  }
  const f: F = [w1 * d + n1, d], g: F = [w2 * d + n2, d]
  const ans = op === 'add' ? add(f, g) : sub(f, g)
  const a = ms(w1, n1, d), b = ms(w2, n2, d)
  const steps: string[] = []
  let wrong: F[]
  if (op === 'add') {
    const s = n1 + n2
    steps.push(`Add the wholes: ${w1} + ${w2} = ${w1 + w2}.`, `Add the fractions: ${n1}/${d} + ${n2}/${d} = ${s}/${d}.`)
    if (s > d) steps.push(`${s}/${d} = 1 ${s - d}/${d}. Carry the 1 whole: ${w1 + w2} + 1 = ${w1 + w2 + 1}.`)
    else if (s === d) steps.push(`${s}/${d} = 1 whole: ${w1 + w2} + 1 = ${w1 + w2 + 1}.`)
    if (s % d) steps.push(...tidy(s % d, d).filter(l => !l.includes('more than 1')))
    wrong = [[(w1 + w2) * d + s - d, d], [(w1 + w2 + 2) * d + s - d, d], [(w1 + w2) * d * 2 + s, 2 * d], [(w1 + w2) * d + 1, d]]
  } else {
    if (n1 < n2) {
      steps.push(`${n1}/${d} is less than ${n2}/${d}, so take 1 whole from ${w1}: ${a} = ${w1 - 1} ${n1 + d}/${d}.`, `Subtract the wholes: ${w1 - 1} − ${w2} = ${w1 - 1 - w2}.`, `Subtract the fractions: ${n1 + d}/${d} − ${n2}/${d} = ${n1 + d - n2}/${d}.`)
      wrong = [[(w1 - w2) * d + (n2 - n1), d], [(w1 - w2) * d + (n1 + d - n2), d], [(w1 - w2 - 1) * d + (n2 - n1), d]]
    } else {
      steps.push(`Subtract the wholes: ${w1} − ${w2} = ${w1 - w2}.`, `Subtract the fractions: ${n1}/${d} − ${n2}/${d} = ${n1 - n2}/${d}.`)
      wrong = [[(w1 - w2) * d + n1 + n2, d], [(w1 - w2 - 1) * d + n1 - n2, d], [(w1 - w2 + 1) * d + n1 - n2, d]]
    }
    const [N, D] = ans
    const frac = N % D
    if (frac) steps.push(...tidy(n1 < n2 ? n1 + d - n2 : n1 - n2, d).filter(l => !l.includes('more than 1')))
  }
  return {
    f, g, ans, a, b, wrong, key: `${a}${op}${b}`,
    steps, hint: op === 'add' ? 'Add the wholes, then add the fractions. If the fractions make more than 1 whole, carry it.' : 'Subtract the fractions first. If the top fraction is too small, take 1 whole and break it into parts.',
    rows: s => [{ label: a, n: f[0], d }, { label: b, n: g[0], d, c: 1, cross: 0 }, ...(s ? [{ label: '= ' + fs(ans), n: (ans[0] * d) / ans[1], d, c: 2 }] : [])],
  }
}

const gen = (form: string, op: 'add' | 'sub') => (form === 'like' ? like(op) : form === 'unlike' ? unlike(op) : mixedGen(op))

function make(skill: string, c: FracAddContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  let op: 'add' | 'sub' = Math.random() < 0.5 ? 'add' : 'sub'
  let q: string, key: string, unit: string | undefined, si = -1
  let G: Gen
  if (kind === 'word') {
    si = rand(0, c.stories.length - 1)
    const s = c.stories[si]
    op = s.op
    G = gen(s.form, op)
    const [name, name2] = names2(c.names)
    q = T(s.en, { name, name2, a: G.a, b: G.b })
    unit = s.unit
    key = `w${si}-${G.key}`
  } else {
    G = gen(kind, op)
    q = op === 'add' ? 'Add. Write the answer in simplest form.' : 'Subtract. Write the answer in simplest form.'
    key = `${kind}${G.key}`
  }
  const answer = fs(G.ans)
  const d: D46 = {
    kind, q, fil: kind === 'word' ? c.cue[op] : c.cue[kind], big: kind === 'word' ? undefined : `${G.a} ${op === 'add' ? '+' : '−'} ${G.b} = ?`,
    fig: { rows: G.rows(false), solved: G.rows(true) }, hint: G.hint, steps: G.steps, unit, v: { si },
  }
  return { skill, key, answer, options: choices(answer, fracWrong(G.ans, G.wrong)), data: d }
}

const Draw: Draw = ({ fig, solved }) => <Strips rows={solved ? fig.solved : fig.rows} />

export const fracAddEngine = engine46({
  make,
  Draw,
  teach: (c: FracAddContent) => ['like', 'unlike', 'mixed'].filter(k => c.kinds.includes(k as Kind)),
  intro: () => ({
    title: 'Adding parts of the same size',
    lines: [
      'Fold one paper strip into halves and another, the same length, into fourths. Lay them side by side.',
      '1 half is as long as 2 fourths. To add 1/2 and 1/4, cut the half into fourths too: 2/4 + 1/4 = 3/4.',
      'We can only add or subtract parts of the same size. So first make the denominators the same, then add or subtract the numerators.',
    ],
    fig: { rows: [{ label: '1/2', n: 1, d: 2 }, { label: '1/4', n: 1, d: 4, c: 1 }], solved: [{ label: '2/4', n: 2, d: 4 }, { label: '1/4', n: 1, d: 4, c: 1 }, { label: '= 3/4', n: 3, d: 4, c: 2 }] },
  }),
  how: 'Add or subtract. Write the answer in simplest form. Isulat ang sagot sa pinakamababang anyo.',
})
