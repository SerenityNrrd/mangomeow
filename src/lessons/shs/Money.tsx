// General Mathematics, financial maths: simple and compound interest, present value, loans paid in
// installments, and the future value of a short annuity. Numbers are chosen so every answer is a whole peso
// and can be worked out on paper with no calculator. Ideas questions (what an annuity is) come from the pack.
import type { Item } from '../parts'
import { shuffle } from '../parts'
import { build, M, NAMES, nearFill, num, opts, peso, pick, Q, rint } from './kit'

type Kind = 'si' | 'mv' | 'rate' | 'time' | 'ci' | 'cint' | 'pv' | 'periods' | 'loan' | 'annuity' | 'concept'
const KINDS: Kind[] = ['si', 'mv', 'rate', 'time', 'ci', 'cint', 'pv', 'periods', 'loan', 'annuity', 'concept']
const TAG: Record<Kind, string> = {
  si: 'Simple interest', mv: 'Simple interest: maturity value', rate: 'Simple interest: the rate', time: 'Simple interest: the time',
  ci: 'Compound interest', cint: 'Compound interest', pv: 'Present value', periods: 'Compounding periods', loan: 'Loans and installments',
  annuity: 'Annuity', concept: 'Ideas and terms',
}
type Unit = 'peso' | 'pct' | 'yr' | 'text'
interface D { kind: Kind; ask: string; unit: Unit; steps: string[]; tip: string }
export interface Concept { q: string; a: string; o: string[]; why: string }

const PS = [5000, 8000, 10000, 12000, 15000, 20000, 25000, 40000, 50000]
const RS = [2, 3, 4, 5, 6, 8, 10, 12]
const who = () => pick(NAMES)
/** Where the money is kept or borrowed. */
const SAVE = ['a cooperative savings account', 'a rural bank time deposit', 'a credit union account', 'a school savings program']
const LEND = ['a lending company', 'a cooperative', 'a relative', 'a rural bank']
const yrs = (t: number) => `${t} year${t === 1 ? '' : 's'}`

/** (1 + r)^t as a fraction over 100^t, so the result is exact: P·(100 + r)^t / 100^t. */
const grow = (P: number, r: number, t: number) => (P * (100 + r) ** t) / 100 ** t
const whole = (n: number) => Math.abs(n - Math.round(n)) < 1e-9

function make(skillId: string, c: any, want?: string): Item {
  const concepts: Concept[] = Array.isArray(c?.concepts) ? c.concepts : []
  const pool = ((c?.kinds as Kind[] | undefined) ?? KINDS).filter(k => KINDS.includes(k) && (k !== 'concept' || concepts.length))
  const kind: Kind = KINDS.includes(want as Kind) && (want !== 'concept' || concepts.length) ? (want as Kind) : pick(pool.length ? pool : KINDS.slice(0, -1))
  const item = (key: string, answer: string | number, options: (string | number)[], d: Omit<D, 'kind'>): Item => ({ skill: skillId, key: kind + ':' + key, answer, options, data: { kind, ...d } satisfies D })

  if (kind === 'si' || kind === 'mv' || kind === 'rate' || kind === 'time') {
    for (;;) {
      const P = pick(PS), r = pick(RS)
      const months = kind === 'si' || kind === 'mv' ? pick([0, 0, 0, 6, 9, 18]) : 0
      const t = months ? months / 12 : rint(1, 5)
      const I = (P * r * t) / 100
      if (!whole(I)) continue
      const tText = months ? `${months} months` : yrs(t)
      const name = who()
      const save = Math.random() < 0.5
      const where = save ? pick(SAVE) : pick(LEND)
      const story = save ? `${name} deposits ${peso(P)} in ${where} that pays ${r}% simple interest a year.` : `${name} borrows ${peso(P)} from ${where} at ${r}% simple interest a year.`
      const tStep = months ? `Time in years: t = [[${months}|12]] = ${num(t)}` : `Time: t = ${t}`
      if (kind === 'si') {
        return item(`${P},${r},${months || t}`, I, opts(I, [P + I, (P * r) / 100, I * 2, Math.round(grow(P, r, Math.max(1, Math.round(t))) - P), I / 2].filter(whole), 4, nearFill(I, 100)), {
          ask: `${story} How much interest ${save ? 'does the deposit earn' : 'is due'} after ${tText}?`,
          unit: 'peso',
          steps: [`Simple interest: I = Prt`, `P = ${peso(P)}, r = ${r}% = ${r / 100}, ${tStep}`, `I = ${P.toLocaleString('en-US')} × ${r / 100} × ${num(t)} = ${peso(I)}`],
          tip: 'Use I = Prt. Write the rate as a decimal and the time in years.',
        })
      }
      if (kind === 'mv') {
        const F = P + I
        return item(`${P},${r},${months || t}`, F, opts(F, [I, P + (P * r) / 100, P + 2 * I, Math.round(grow(P, r, Math.max(1, Math.round(t))))].filter(whole), 4, nearFill(F, 100)), {
          ask: `${story} What is the maturity value (principal plus interest) after ${tText}?`, unit: 'peso',
          steps: [`Interest first: I = Prt = ${P.toLocaleString('en-US')} × ${r / 100} × ${num(t)} = ${peso(I)}`, `Maturity value: F = P + I = ${peso(P)} + ${peso(I)}`, `F = ${peso(F)}`],
          tip: 'Find the interest with I = Prt, then add it to the principal.',
        })
      }
      if (kind === 'rate') {
        return item(`${P},${I},${t}`, r, opts(r, [r * t, (I / P) * 100, r + 1, r - 1, r * 2].filter(v => v > 0 && whole(v * 100)), 4, () => r + pick([-2, 2, 3, 4])), {
          ask: `${name} ${save ? 'deposited' : 'borrowed'} ${peso(P)} at simple interest. After ${yrs(t)}, the interest was ${peso(I)}. What was the annual interest rate?`, unit: 'pct',
          steps: [`From I = Prt, the rate is r = [[I|Pt]]`, `r = [[${I.toLocaleString('en-US')}|${P.toLocaleString('en-US')} × ${t}]] = [[${I.toLocaleString('en-US')}|${(P * t).toLocaleString('en-US')}]] = ${r / 100}`, `As a percent: ${r}% a year`],
          tip: 'Divide the interest by the principal times the time, then write it as a percent.',
        })
      }
      return item(`${P},${I},${r}`, t, opts(t, [t + 1, t - 1, I / P, r * t, t * 2].filter(v => v > 0 && whole(v)), 4, () => t + rint(1, 4)), {
        ask: `${name} ${save ? 'deposited' : 'borrowed'} ${peso(P)} at ${r}% simple interest a year. The interest came to ${peso(I)}. For how many years was the money ${save ? 'deposited' : 'borrowed'}?`, unit: 'yr',
        steps: [`From I = Prt, the time is t = [[I|Pr]]`, `t = [[${I.toLocaleString('en-US')}|${P.toLocaleString('en-US')} × ${r / 100}]] = [[${I.toLocaleString('en-US')}|${((P * r) / 100).toLocaleString('en-US')}]]`, `t = ${t} years`],
        tip: 'The interest for one year is P × r. How many years of that make the total interest?',
      })
    }
  }
  if (kind === 'ci' || kind === 'cint' || kind === 'pv') {
    for (;;) {
      const P = pick([1000, 2000, 4000, 5000, 10000, 20000, 25000, 40000, 50000])
      const r = pick([2, 4, 5, 8, 10, 12, 20]), t = pick([2, 2, 3])
      const F = grow(P, r, t)
      if (!whole(F) || F > 200000) continue
      const name = who()
      const fac = `(1 + ${r / 100})^${t}`
      const simple = P + (P * r * t) / 100
      if (kind === 'ci' || kind === 'cint') {
        const ans = kind === 'ci' ? F : F - P
        const wrong = kind === 'ci'
          ? [simple, grow(P, r, t - 1), F - P, grow(P, r, t + 1)]
          : [simple - P, F, (P * r) / 100, grow(P, r, t - 1) - P]
        return item(`${P},${r},${t}`, ans, opts(ans, wrong.filter(whole), 4, nearFill(ans, 100)), {
          ask: `${name} puts ${peso(P)} in ${pick(SAVE)} that pays ${r}% interest compounded annually. ${kind === 'ci' ? `How much is in the account after ${yrs(t)}?` : `How much interest has it earned after ${yrs(t)}?`}`, unit: 'peso',
          steps: [`Compound amount: F = P(1 + r)^t`, `F = ${P.toLocaleString('en-US')} × ${fac} = ${P.toLocaleString('en-US')} × ${String((100 + r) ** t / 100 ** t)} = ${peso(F)}`, ...(kind === 'cint' ? [`Interest = F − P = ${peso(F)} − ${peso(P)} = ${peso(F - P)}`] : [`Year by year: ${Array.from({ length: t + 1 }, (_, y) => peso(grow(P, r, y))).join(' → ')}. Each year earns interest on the interest too.`])],
          tip: `Multiply by (1 + ${r / 100}) once for each year, ${t} times.`,
        })
      }
      const wrong = [Math.round(F / (1 + (r * t) / 100)), Math.round(F * (1 - (r * t) / 100)), Math.round(F - (F - P) / 2), grow(P, r, 1)]
      return item(`${P},${r},${t}`, P, opts(P, wrong.filter(whole), 4, nearFill(P, 500)), {
        ask: `${name} wants ${peso(F)} in ${yrs(t)} for college fees. How much should be deposited now at ${r}% compounded annually?`, unit: 'peso',
        steps: [`Present value: P = [[F|(1 + r)^t]]`, `P = [[${F.toLocaleString('en-US')}|${fac}]] = [[${F.toLocaleString('en-US')}|${String((100 + r) ** t / 100 ** t)}]]`, `P = ${peso(P)}. Check: ${peso(P)} grows to ${peso(F)}.`],
        tip: 'Go backwards: divide by (1 + r) once for each year.',
      })
    }
  }
  if (kind === 'periods') {
    const [freq, m, js] = pick([['semi-annually', 2, [4, 6, 8, 10, 12]], ['quarterly', 4, [4, 8, 12, 16]], ['monthly', 12, [6, 12, 18, 24]]] as [string, number, number[]][])
    const j = pick(js), t = rint(2, 5)
    const i = j / m, n = m * t
    const f = (a: number, b: number) => `i = ${num(a)}%, n = ${b}`
    const ans = f(i, n)
    return item(`${freq},${j},${t}`, ans, opts(ans, [f(j, n), f(i, t), f(j, t), f(i, m)]), {
      ask: `${peso(pick(PS))} is invested at ${j}% a year compounded ${freq} for ${yrs(t)}. What are the interest rate per period (i) and the number of periods (n)?`, unit: 'text',
      steps: [`Compounded ${freq} means ${m} periods a year.`, `Rate per period: i = [[${j}%|${m}]] = ${num(i)}%`, `Number of periods: n = ${m} × ${t} = ${n}`],
      tip: `Divide the yearly rate by the number of periods in a year, and multiply the years by it.`,
    })
  }
  if (kind === 'loan') {
    for (;;) {
      const P = pick([12000, 18000, 24000, 30000, 36000, 48000, 60000]), r = pick([5, 6, 8, 10, 12]), t = pick([1, 1, 2])
      const n = 12 * t, I = (P * r * t) / 100, total = P + I, R = total / n
      if (!whole(I) || !whole(R)) continue
      const thing = pick(['a refrigerator', 'a motorcycle', 'a laptop for school', 'a sewing machine for a small business', 'a rice thresher'])
      const name = who()
      return item(`${P},${r},${t}`, R, opts(R, [P / n, total, I / n, R + I / n].filter(whole), 4, nearFill(R, 50)), {
        ask: `${name} buys ${thing} worth ${peso(P)} on installment: ${r}% simple interest a year on the full price, paid in equal monthly payments over ${yrs(t)}. How much is each monthly payment?`, unit: 'peso',
        steps: [`Interest: I = Prt = ${P.toLocaleString('en-US')} × ${r / 100} × ${t} = ${peso(I)}`, `Total to pay: ${peso(P)} + ${peso(I)} = ${peso(total)}`, `Number of payments: 12 × ${t} = ${n}. Each payment: ${peso(total)} ÷ ${n} = ${peso(R)}`],
        tip: 'Add the interest to the price first, then share the total over all the months.',
      })
    }
  }
  if (kind === 'annuity') {
    for (;;) {
      const R = pick([1000, 2000, 5000, 10000]), i = pick([5, 10, 20]), n = pick([2, 3])
      const vals = Array.from({ length: n }, (_, k) => grow(R, i, n - 1 - k))
      const FV = vals.reduce((a, b) => a + b, 0)
      if (!vals.every(whole)) continue
      const name = who()
      return item(`${R},${i},${n}`, FV, opts(FV, [R * n, grow(R * n, i, 1), grow(R, i, n) * 1 + R * (n - 1), grow(R * n, i, n)].filter(whole), 4, nearFill(FV, 100)), {
        ask: `${name} deposits ${peso(R)} at the end of each year for ${n} years in a fund that earns ${i}% compounded annually. How much is in the fund right after the last deposit? (This is the future value of an ordinary annuity.)`, unit: 'peso',
        steps: [
          `Each deposit grows for the years left after it is made. The last one has no time to grow.`,
          ...vals.map((v, k) => `Deposit ${k + 1}: ${peso(R)}${n - 1 - k ? ` × (1 + ${i / 100})^${n - 1 - k}` : ''} = ${peso(v)}`),
          `Add them: future value = ${peso(FV)}`,
        ],
        tip: 'Grow each deposit separately for the years it stays in, then add. The last deposit earns nothing.',
      })
    }
  }
  const q = pick(concepts)
  const k = concepts.indexOf(q)
  return item(String(k), q.a, opts(q.a, shuffle(q.o)), { ask: q.q, unit: 'text', steps: [q.why], tip: q.why.split('. ')[0] + '.' })
}

export const moneyEngine = build({
  make: (skill, c, kind) => make(skill.id, c, kind),
  Body: ({ item }) => {
    const d = item.data as D
    return <Q tag={TAG[d.kind]}><p class="shs-stem"><M s={d.ask} /></p></Q>
  },
  steps: it => (it.data as D).steps,
  hint: it => (it.data as D).tip,
  text: it => (it.data as D).ask.replace(/\^(\d)/g, (_, e) => '^' + e),
  sheet: { how: 'Show your solution. Write the answer in pesos, percent or years.', blank: true },
  input: it => (typeof it.answer === 'number' ? { type: 'number' } : {}),
  show: (v, it) => {
    const u = (it.data as D).unit
    if (typeof v !== 'number') return v
    return u === 'peso' ? peso(v) : u === 'pct' ? `${num(v)}%` : u === 'yr' ? `${num(v)} years` : num(v)
  },
})
