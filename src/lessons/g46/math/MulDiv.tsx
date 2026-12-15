// Multiplying and dividing larger numbers (Grade 4): 2-digit × 1-digit and × 2-digit with the area model,
// long division of 3-digit numbers (with zeros in the quotient, and with remainders), and word problems drawn as equal units.
import { AreaModel, Units } from './figs'
import { choices, engine46, fmt, near, peso, pick, rand, T, names2, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'mul21' | 'mul22' | 'div' | 'divr' | 'word'
interface Story { op: 'mul' | 'div' | 'up'; en: string; a: [number, number]; b: [number, number]; money?: boolean; unit?: string }
export interface MulDivContent { kinds: Kind[]; cue: Record<string, string>; names: string[]; stories: Story[] }

const PLACE = ['ones', 'tens', 'hundreds', 'thousands']

/** Long division, one line per digit: divide, write the digit, carry the remainder to the next digit. */
export function longSteps(n: number, d: number): string[] {
  const ds = String(n).split('').map(Number)
  const out: string[] = []
  let rem = 0, started = false
  ds.forEach((g, i) => {
    const pl = PLACE[ds.length - 1 - i]
    const cur = rem * 10 + g
    const q = Math.floor(cur / d), r = cur - q * d
    const lead = i === 0 ? `${cur} ${pl}` : `Bring down the ${g}: ${cur} ${pl}`
    if (!started && q === 0 && i < ds.length - 1) { out.push(`${lead}. ${cur} is less than ${d}, so carry it to the next place.`); rem = cur; return }
    out.push(`${lead}. ${cur} ÷ ${d} = ${q}${r ? ` remainder ${r}` : ''}. Write ${q} in the ${pl} place.`)
    started = true
    rem = r
  })
  const q = Math.floor(n / d), r = n % d
  out.push(`Check: ${fmt(q)} × ${d}${r ? ` + ${r}` : ''} = ${fmt(n)}.`)
  return out
}

function mulSteps(a: number, b: number): string[] {
  const at = a - (a % 10), ao = a % 10
  if (b < 10 && (ao === 0 || at === 0)) return [`${a} × ${b} = ${fmt(a * b)}`]
  if (b < 10) return [`Split ${a} into ${at} and ${ao}.`, `${at} × ${b} = ${fmt(at * b)}`, `${ao} × ${b} = ${ao * b}`, `${fmt(at * b)} + ${ao * b} = ${fmt(a * b)}`]
  const bt = b - (b % 10), bo = b % 10
  if (bo === 0) return [`${a} × ${bt / 10} = ${fmt(a * bt / 10)}, so ${a} × ${bt} = ${fmt(a * bt)} (10 times as much).`]
  return [`Split ${b} into ${bt} and ${bo}.`, `${a} × ${bt} = ${fmt(a * bt)}`, ...(bo ? [`${a} × ${bo} = ${fmt(a * bo)}`, `${fmt(a * bt)} + ${fmt(a * bo)} = ${fmt(a * b)}`] : [])]
}

function make(skill: string, c: MulDivContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  const cue = c.cue[kind]
  if (kind === 'mul21' || kind === 'mul22') {
    let a = rand(12, 99), b = kind === 'mul21' ? rand(3, 9) : rand(11, 49)
    while (a % 10 === 0) a = rand(12, 99)
    while (b % 10 === 0) b = rand(11, 49)
    const ans = a * b
    let wrong: number[]
    if (kind === 'mul21') {
      const carry = Math.floor(((a % 10) * b) / 10) * 10
      wrong = [carry ? ans - carry : ans + 10, (a - (a % 10)) * b + (a % 10), ans - a, ans + a, ...near(ans, 10)]
    } else {
      const bt = Math.floor(b / 10), bo = b % 10
      wrong = [a * bo + a * bt, Math.floor(a / 10) * bt * 100 + (a % 10) * bo, ans - a, ans + 100, ans - 100, ...near(ans, 10)]
    }
    const d: D46 = { kind, q: 'Multiply.', fil: cue, big: `${a} × ${b} = ?`, fig: { t: 'area', a, b }, hint: b < 10 ? `Split ${a} into tens and ones. Multiply each part by ${b}, then add.` : `Split ${b} into ${b - (b % 10)} and ${b % 10}. Multiply ${a} by each part, then add.`, steps: mulSteps(a, b), v: { a, b } }
    return { skill, key: `${kind}${a}x${b}`, answer: ans, options: choices(ans, wrong, v => v > 0 && v !== ans), data: d }
  }
  if (kind === 'div' || kind === 'divr') {
    const dv = rand(3, 9)
    let q: number
    // A zero in the tens of the quotient (824 ÷ 4 = 206) catches the most common slip, so it comes up often.
    if (kind === 'div' && Math.random() < 0.3) { for (;;) { q = rand(1, 2) * 100 + rand(1, 9); if (q * dv <= 999) break } }
    else { for (;;) { q = rand(Math.ceil(100 / dv), Math.floor(999 / dv)); if (q * dv >= 100 && q >= 12) break } }
    const r = kind === 'divr' ? rand(1, dv - 1) : 0
    const n = q * dv + r
    if (n > 999) return make(skill, c, kind)
    const hint = `Start at the left: how many ${dv}s are in ${Math.floor(n / 100) >= dv ? Math.floor(n / 100) : Math.floor(n / 10)}? Then bring down the next digit.`
    const steps = longSteps(n, dv)
    if (kind === 'div') {
      const s = String(q)
      const wrong = [...(s.includes('0') ? [Number(s.replace(/0/g, ''))] : []), q + 1, q - 1, q + 10, q - 10, ...near(q)]
      const d: D46 = { kind, q: 'Divide.', fil: cue, big: `${n} ÷ ${dv} = ?`, fig: { t: 'units', n: dv, whole: fmt(n) }, hint, steps, v: { n, dv } }
      return { skill, key: `d${n}/${dv}`, answer: q, options: choices(q, wrong, v => v > 0), data: d }
    }
    const ans = `${q} R ${r}`
    const wrong = [`${q - 1} R ${r + dv}`, `${q + 1} R ${r}`, `${q} R ${dv - r}`, `${q - 1} R ${r}`, `${q + 1} R ${dv - r}`].filter(w => w !== ans)
    const d: D46 = { kind, q: 'Divide. Write the quotient and the remainder.', fil: cue, big: `${n} ÷ ${dv} = ?`, fig: { t: 'units', n: dv, whole: fmt(n) }, hint: `${hint} The remainder must be less than ${dv}.`, steps, v: { n, dv } }
    return { skill, key: `r${n}/${dv}`, answer: ans, options: choices(ans, wrong), data: d }
  }
  // Word problem: the story says whether to multiply or divide.
  const si = rand(0, c.stories.length - 1)
  const s = c.stories[si]
  const a = rand(s.a[0], s.a[1]), b = rand(s.b[0], s.b[1])
  const [name, name2] = names2(c.names)
  const money = !!s.money
  const m = (x: number) => (money ? peso(x) : fmt(x))
  let ans: number, wrong: number[], fig: any, steps: string[], hint: string, vals: Record<string, string | number>
  if (s.op === 'mul') {
    ans = a * b
    vals = { name, name2, a: m(a), b, t: m(ans) }
    wrong = [a + b, ans + 10, ans - 10, ans - a, ...near(ans, 10)]
    fig = { t: 'units', n: b, lab: m(a), whole: '?' }
    steps = [`There are ${b} equal groups of ${m(a)}. Multiply.`, ...(Math.max(a, b) % 10 ? mulSteps(Math.max(a, b), Math.min(a, b)) : [`${fmt(a)} × ${b} = ${fmt(ans)}`])]
    hint = `${b} equal groups of ${m(a)}: multiply ${a} × ${b}.`
  } else if (s.op === 'div') {
    ans = a
    const t = a * b
    vals = { name, name2, a: '?', b, t: m(t) }
    wrong = [a + 1, a - 1, a + 10, t - b, ...near(a)]
    fig = { t: 'units', n: b, whole: m(t), at: { 0: '?' } }
    steps = [`Share ${m(t)} into ${b} equal parts. Divide.`, ...longSteps(t, b)]
    hint = `Share ${m(t)} equally into ${b} parts: divide ${fmt(t)} ÷ ${b}.`
  } else {
    // Round up: the last group is not full, but it still needs one more (jeepney, box, trip).
    const t = a * b - rand(1, b - 1)
    ans = a
    vals = { name, name2, a: '?', b, t: m(t) }
    wrong = [a - 1, a + 1, Math.floor(t / b) === a ? a + 2 : Math.floor(t / b), ...near(a)]
    fig = { t: 'units', n: Math.min(a, 13), lab: String(b), whole: m(t) }
    steps = [...longSteps(t, b).slice(0, -1), `${fmt(t)} ÷ ${b} = ${a - 1} R ${t - (a - 1) * b}.`, `The ${t - (a - 1) * b} left over still need one more, so the answer is ${a - 1} + 1 = ${a}.`]
    hint = `Divide ${fmt(t)} by ${b}. If there is a remainder, the leftovers still need one more.`
  }
  const q = T(s.en, vals)
  const d: D46 = { kind, q, fil: c.cue[s.op] ?? cue, fig, hint, steps, money, unit: s.unit, v: { si, a, b } }
  return { skill, key: `w${si}-${a}-${b}`, answer: ans, options: choices(ans, wrong, v => v > 0 && v !== ans), data: d }
}

const Draw: Draw = ({ fig, solved }) => {
  if (fig.t === 'area') return <AreaModel a={fig.a} b={fig.b} show={!!solved} />
  if (fig.t === 'units') return <Units whole={fig.whole} rows={[{ n: fig.n, lab: fig.lab ?? '?', at: fig.at }]} />
  return null
}

export const mulDivEngine = engine46({
  make,
  Draw,
  teach: (c: MulDivContent) => ['mul21', 'mul22', pick(c.kinds.includes('divr') ? ['div', 'divr'] : ['div'])].filter(k => c.kinds.includes(k as Kind)),
  intro: () => ({
    title: 'Big numbers in friendly parts',
    lines: [
      'Take 23 bottle caps and make 4 rows of them. Counting one by one is slow.',
      'Split 23 into 20 and 3. Four rows of 20 is 80. Four rows of 3 is 12. Together: 80 + 12 = 92.',
      'The area model draws this: one box for each part. Multiply each box, then add the boxes.',
      'Dividing goes the other way: share the hundreds first, then the tens, then the ones.',
    ],
    fig: { t: 'area', a: 23, b: 4 },
  }),
  how: 'Solve. Show your work. Lutasin at ipakita ang solusyon.',
})
