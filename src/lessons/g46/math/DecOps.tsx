// Decimal operations (Grade 5): adding and subtracting with the points lined up, multiplying by a whole number and by a
// decimal, × and ÷ by 10, 100 and 1,000, dividing a decimal by a whole number, and palengke and money word problems.
// Practice shows the column with the points lined up, or an estimate to check the point.
import { choices, engine46, fixed, fmt, near, peso, pick, r4, rand, T, names2, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'add' | 'sub' | 'mul' | 'mul10' | 'div' | 'word'
interface Story { op: 'total' | 'change' | 'times' | 'perkg' | 'share' | 'diff'; en: string; unit?: string; money?: boolean }
export interface DecOpsContent { kinds: Kind[]; cue: Record<string, string>; names: string[]; stories: Story[] }

/** Decimal places of a number (up to 4). */
const dp = (x: number) => { const s = String(r4(x)); return s.includes('.') ? s.split('.')[1].length : 0 }
/** A number with 1 or 2 decimal places, between lo and hi. */
const dec = (lo: number, hi: number, places = rand(1, 2)) => { for (;;) { const x = r4(rand(Math.ceil(lo * 10 ** places), Math.floor(hi * 10 ** places)) / 10 ** places); if (dp(x) === places) return x } }

interface Gen { ans: number; wrong: number[]; big?: string; steps: string[]; hint: string; fig?: any; key: string }

function addSub(op: 'add' | 'sub', a?: number, b?: number): Gen {
  if (a === undefined || b === undefined) {
    const pa = rand(0, 2), pb = pa === 2 ? rand(0, 1) : 2
    a = dec(1, 60, pa); b = dec(0.1, 30, pb)
    if (op === 'sub' && b > a) [a, b] = [b, a]
    if (a === b) return addSub(op)
    if (Math.random() < 0.5 && op === 'add') [a, b] = [b, a]
  }
  const ans = r4(op === 'add' ? a + b : a - b)
  const P = Math.max(dp(a), dp(b))
  // Lining up the last digits instead of the points: 12.5 + 3.75 read as 1.25 + 3.75.
  const shiftA = dp(a) < dp(b) ? r4(a / 10 ** (dp(b) - dp(a))) : a
  const shiftB = dp(b) < dp(a) ? r4(b / 10 ** (dp(a) - dp(b))) : b
  const mis = r4(op === 'add' ? shiftA + shiftB : shiftA - shiftB)
  const s = op === 'add' ? '+' : '−'
  return {
    ans, wrong: [mis, r4(ans + 0.1), r4(ans - 0.1), r4(ans + 1), r4(ans * 10), ...near(ans, 0.01)].filter(x => x > 0), big: `${fmt(a)} ${s} ${fmt(b)} = ?`, key: `${a}${op}${b}`,
    steps: [`Line up the decimal points. Write zeros so both have ${P} place${P > 1 ? 's' : ''}: ${fixed(a, P)} ${s} ${fixed(b, P)}.`, `${op === 'add' ? 'Add' : 'Subtract'} as with whole numbers, starting from the right: ${fixed(ans, P)}.`, `Bring the point straight down: ${fmt(ans)}.`],
    hint: 'Line up the decimal points, not the last digits. Fill empty places with 0.',
    fig: { t: 'col', a, b, op },
  }
}

function make(skill: string, c: DecOpsContent, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  let G: Gen, q = '', money = false, unit: string | undefined, fil = c.cue[kind], si = -1
  if (kind === 'add' || kind === 'sub') {
    G = addSub(kind)
    q = kind === 'add' ? 'Add.' : 'Subtract.'
  } else if (kind === 'mul') {
    const both = Math.random() < 0.45
    const a = both ? dec(0.1, 9, 1) : dec(1, 20, rand(1, 2)), b = both ? dec(0.1, 2, 1) : rand(2, 9)
    const ans = r4(a * b), P = dp(a) + dp(b)
    G = {
      ans, wrong: [r4(ans * 10), r4(ans / 10), r4(ans + b), r4(Math.floor(a) * b + (a - Math.floor(a))), r4(ans + 0.1), ...near(ans, 0.1)].filter(x => x > 0), big: `${fmt(a)} × ${fmt(b)} = ?`, key: `m${a}x${b}`,
      steps: [`Multiply without the points: ${fmt(Math.round(a * 10 ** dp(a)))} × ${fmt(Math.round(b * 10 ** dp(b)))} = ${fmt(Math.round(ans * 10 ** P))}.`, `Count the decimal places: ${dp(a)}${dp(b) ? ` + ${dp(b)}` : ''} = ${P}. Put the point ${P} place${P > 1 ? 's' : ''} from the right: ${fixed(ans, P)}${dp(ans) < P ? ` = ${fmt(ans)}` : ''}.`],
      hint: 'Multiply as if there were no points, then count the decimal places in both numbers.',
      fig: { t: 'est', a, b },
    }
    q = 'Multiply.'
  } else if (kind === 'mul10') {
    const p = pick([10, 100, 1000]), times = Math.random() < 0.55
    const a = times ? dec(0.01, 50) : dec(1, 900, rand(0, 1))
    const ans = r4(times ? a * p : a / p)
    const z = Math.log10(p)
    const other = (k: number) => r4(times ? a * 10 ** k : a / 10 ** k)
    G = {
      ans, wrong: [r4(times ? a / p : a * p), other(z === 1 ? 2 : z - 1), other(z === 3 ? 2 : z + 1)].filter(x => x !== ans && x > 0), big: `${fmt(a)} ${times ? '×' : '÷'} ${fmt(p)} = ?`, key: `t${a}${times}${p}`,
      steps: [`${fmt(p)} has ${z} zero${z > 1 ? 's' : ''}, so the point moves ${z} place${z > 1 ? 's' : ''} to the ${times ? 'right' : 'left'}${times ? ' (the number gets bigger)' : ' (the number gets smaller)'}.`, `${fmt(a)} ${times ? '×' : '÷'} ${fmt(p)} = ${fmt(ans)}`],
      hint: `${times ? 'Multiplying' : 'Dividing'} by ${fmt(p)} moves the decimal point ${z} place${z > 1 ? 's' : ''} to the ${times ? 'right' : 'left'}.`,
    }
    q = times ? 'Multiply.' : 'Divide.'
  } else if (kind === 'div') {
    let n: number, qn: number, a: number
    do { n = rand(2, 9); qn = dec(0.2, 12, rand(1, 2)); a = r4(qn * n) } while (dp(a) !== dp(qn))
    G = {
      ans: qn, wrong: [r4(qn * 10), r4(qn / 10), r4(qn + 0.1), r4(qn - 0.1), r4(a - n), ...near(qn, 0.01)].filter(x => x > 0), big: `${fmt(a)} ÷ ${n} = ?`, key: `d${a}/${n}`,
      steps: [`Divide as with whole numbers: ${fmt(Math.round(a * 10 ** dp(a)))} ÷ ${n} = ${fmt(Math.round(qn * 10 ** dp(a)))}.`, `Put the point in the answer straight above the point in ${fmt(a)}: ${fmt(qn)}.`, `Check: ${fmt(qn)} × ${n} = ${fmt(a)}.`],
      hint: `Divide as usual and keep the point in the same place. Estimate: ${fmt(a)} ÷ ${n} is about ${fmt(Math.round(a / n))}.`,
      fig: { t: 'est', a, n },
    }
    q = 'Divide.'
  } else {
    si = rand(0, c.stories.length - 1)
    const s = c.stories[si]
    const [name, name2] = names2(c.names)
    money = !!s.money
    unit = s.unit
    fil = c.cue[s.op] ?? fil
    const m = (x: number) => (money ? peso(x) : fmt(x))
    const cents = () => r4(rand(10, 300) + pick([0, 0.25, 0.5, 0.75, 0.5]))
    let vals: Record<string, string | number>
    switch (s.op) {
      case 'total': { const a = cents(), b = cents(); G = { ...addSub('add', a, b), big: undefined }; vals = { a: m(a), b: m(b) }; G.key = `t${a}-${b}`; break }
      case 'change': {
        const a = cents(), b = cents(), spent = r4(a + b), bill = spent < 500 ? pick([500, 1000]) : 1000
        const ans = r4(bill - spent)
        G = { ans, wrong: [spent, r4(ans + 1), r4(ans - 1), r4(ans + 0.5), r4(bill - a), ...near(ans, 0.25)].filter(x => x > 0), steps: [`Spent: ${m(a)} + ${m(b)} = ${m(spent)}.`, `Change: ${m(bill)} − ${m(spent)} = ${m(ans)}.`], hint: 'First add what was bought. Then subtract it from the money paid.', key: `c${a}-${b}-${bill}`, fig: { t: 'col', a: bill, b: spent, op: 'sub' } }
        vals = { a: m(a), b: m(b), bill: m(bill) }
        break
      }
      case 'times': {
        const p = r4(rand(8, 95) + pick([0.25, 0.5, 0.75])), n = rand(2, 9), ans = r4(p * n)
        G = { ans, wrong: [r4(ans / 10), r4(ans + n), r4(Math.floor(p) * n), r4(ans + 0.5), ...near(ans, 0.25)].filter(x => x > 0), steps: [`${m(p)} × ${n}`, `= ${m(ans)}`], hint: `${n} at ${m(p)} each: multiply.`, key: `x${p}-${n}`, fig: { t: 'est', a: p, b: n } }
        vals = { p: m(p), n }
        break
      }
      case 'perkg': {
        const kg = pick([0.25, 0.5, 0.75, 1.5, 2.5, 1.25, 0.4, 1.2]), p = rand(4, 60) * 5, ans = r4(kg * p)
        G = { ans, wrong: [r4(ans * 10), r4(ans / 10), r4(p - ans), r4(ans + p), ...near(ans, 5)].filter(x => x > 0 && x !== ans), steps: [`${fmt(kg)} × ${m(p)}`, `= ${m(ans)}`], hint: `${fmt(kg)} kg at ${m(p)} per kilogram: multiply. Less than 1 kg costs less than ${m(p)}.`, key: `k${kg}-${p}`, fig: { t: 'est', a: kg, b: p } }
        vals = { kg: fmt(kg), p: m(p) }
        break
      }
      case 'share': {
        const n = rand(2, 8), each = r4(rand(5, 200) + pick([0, 0.25, 0.5, 0.75])), tot = r4(each * n)
        G = { ans: each, wrong: [r4(each * 10), r4(each / 10), r4(each + 1), r4(tot - n), ...near(each, 0.25)].filter(x => x > 0), steps: [`${m(tot)} ÷ ${n}`, `= ${m(each)}`, `Check: ${m(each)} × ${n} = ${m(tot)}.`], hint: `Share equally: divide ${m(tot)} by ${n}.`, key: `s${tot}-${n}`, fig: { t: 'est', a: tot, n } }
        vals = { t: m(tot), n }
        break
      }
      default: {
        const a = dec(1, 20), b = dec(0.5, a - 0.1)
        G = { ...addSub('sub', a, b), big: undefined }
        vals = { a: m(a), b: m(b) }
        G.key = `f${a}-${b}`
      }
    }
    q = T(s.en, { name, name2, ...vals })
  }
  const d: D46 = { kind, q, fil, big: kind === 'word' ? undefined : G.big, fig: G.fig, hint: G.hint, steps: G.steps, money, unit, v: { si } }
  return { skill, key: (si >= 0 ? `w${si}` : kind) + G.key, answer: G.ans, options: choices(G.ans, G.wrong.map(r4).filter(x => !money || dp(x) <= 2)), data: d }
}

/** The column, points lined up, empty places filled with 0. */
function Col({ a, b, op, money }: { a: number; b: number; op: 'add' | 'sub'; money?: boolean }) {
  const P = Math.max(dp(a), dp(b), money ? 2 : 0)
  const A = fixed(a, P).replace(/,/g, ''), B = fixed(b, P).replace(/,/g, '')
  const w = Math.max(A.length, B.length) + 1
  const row = (s: string, sign = '') => (sign + s.padStart(w - sign.length, ' ')).split('')
  return (
    <table class="m46-col" aria-label={`${A} ${op === 'add' ? 'plus' : 'minus'} ${B}, points lined up`}>
      <tbody>
        <tr>{row(A).map((ch, i) => <td key={i} class={ch === '.' ? 'pt' : ''}>{ch.trim()}</td>)}</tr>
        <tr class="last">{row(B, op === 'add' ? '+' : '−').map((ch, i) => <td key={i} class={ch === '.' ? 'pt' : ''}>{ch.trim()}</td>)}</tr>
      </tbody>
    </table>
  )
}

const Draw: Draw = ({ fig }) => {
  if (!fig) return null
  if (fig.t === 'col') return <Col a={fig.a} b={fig.b} op={fig.op} />
  if (fig.t === 'est') {
    const e = fig.n ? `${fmt(fig.a)} ÷ ${fig.n} is about ${fmt(Math.round(fig.a))} ÷ ${fig.n}` : `${fmt(fig.a)} × ${fmt(fig.b)} is about ${fmt(Math.max(1, Math.round(fig.a)))} × ${fmt(fig.b >= 1 ? Math.round(fig.b) : fig.b)}`
    return <p class="m46-est">Estimate first: {e}. Use it to check where the point goes.</p>
  }
  return null
}

export const decOpsEngine = engine46({
  make,
  Draw,
  teach: (c: DecOpsContent) => ['add', 'sub', 'mul', 'div'].filter(k => c.kinds.includes(k as Kind)).sort(() => Math.random() - 0.5).slice(0, 2).concat(['mul10']),
  intro: () => ({
    title: 'Keep the points in line',
    lines: [
      'At the palengke, tomatoes cost ₱12.50 and onions cost ₱8.75. To add the prices, pesos go under pesos and centavos under centavos.',
      'So we line up the decimal points: 12.50 + 8.75 = 21.25.',
      'To multiply, ignore the points first, then count the decimal places: 0.6 × 0.3 → 6 × 3 = 18 → two places → 0.18.',
      'An estimate tells you if the point is in the right place: 2.4 × 3 is about 2 × 3 = 6, so the answer 7.2 makes sense.',
    ],
  }),
  how: 'Solve. Line up the decimal points. Ihanay ang mga decimal point.',
})
