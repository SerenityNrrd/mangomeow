// Percent problems (Grade 6): percent of a number, what percent one number is of another, the whole from a part,
// discounts and sale prices, percent increase and decrease, and VAT:
// adding 12% VAT, and the VAT-free price from a price with VAT. Each is drawn as a percent bar in practice.
import { BarModel } from '../../g23/math/Bar'
import { choices, engine46, fmt, gcd, names2, near, peso, pick, rand, T, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'pctof' | 'whatpct' | 'whole' | 'discount' | 'change' | 'vat' | 'word'
type Op = 'pctof' | 'whatpct' | 'whole' | 'sale' | 'off' | 'up' | 'down' | 'upnew' | 'downnew' | 'vatadd' | 'vatfree' | 'vatamt'
interface Story { op: Op; en: string; money?: boolean; unit?: string }
export interface Pct6Content { kinds: Kind[]; cue: Record<string, string>; names: string[]; stories: Story[] }

const OPS: Record<string, Op[]> = { discount: ['sale', 'off'], change: ['up', 'down', 'upnew', 'downnew'], vat: ['vatadd', 'vatfree', 'vatamt'], word: ['pctof', 'whatpct', 'whole'] }
const NICE = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 65, 70, 75, 80, 90]

type Seg = { v: number; lab: string; cls: 'p1' | 'p2' | 'gone' | 'gap' }
interface Gen { ans: number; wrong: number[]; vals: Record<string, string | number>; steps: string[]; hint: string; rows: { who?: string; segs: Seg[]; total?: string }[]; solved: { who?: string; segs: Seg[]; total?: string }[]; suf?: string; money?: boolean; key: string; big?: string }

/** A whole that P% of comes out whole. */
const wholeFor = (P: number, lo: number, hi: number) => { const k = 100 / gcd(P, 100); return k * rand(Math.max(1, Math.ceil(lo / k)), Math.max(1, Math.floor(hi / k))) }

function gen(op: Op, money: boolean): Gen {
  const m = (x: number) => (money ? peso(x) : fmt(x))
  const ok = (xs: number[], ans: number) => xs.filter(x => x > 0 && x !== ans && Number.isInteger(x))
  switch (op) {
    case 'pctof': case 'whatpct': case 'whole': {
      const P = Math.random() < 0.7 ? pick(NICE) : rand(1, 99)
      const w = wholeFor(P, money ? 100 : 20, money ? 3000 : 600)
      const part = (w * P) / 100
      const bar = (a: string, b: string, t: string) => [{ segs: [{ v: P, lab: a, cls: 'p1' as const }, { v: 100 - P, lab: '', cls: 'p2' as const }], total: t }]
      if (op === 'pctof') return {
        ans: part, money, wrong: ok([w - part, (w * P) / 10, P, part + w / 10, part * 2, ...near(part, 5)], part), vals: { p: P, w: m(w) }, key: `o${P}-${w}`, big: `${P}% of ${m(w)} = ?`,
        steps: [`${P}% = ${P}/100`, `${P}/100 × ${fmt(w)} = ${fmt(w * P)} ÷ 100 = ${m(part)}`], hint: `Find 1% (${fmt(w)} ÷ 100) and multiply by ${P}, or use 10% and 5% as steps.`,
        rows: bar(`${P}% = ?`, '', `100% = ${m(w)}`), solved: bar(`${P}% = ${m(part)}`, '', `100% = ${m(w)}`),
      }
      if (op === 'whatpct') return {
        ans: P, suf: '%', wrong: ok([100 - P, part, Math.round((w / part) * 10), P + 5, P - 5, P * 2, ...near(P, 5)].filter(x => x < 100), P), vals: { part: m(part), w: m(w) }, key: `p${part}-${w}`, big: `${m(part)} is ?% of ${m(w)}`,
        steps: [`${fmt(part)} out of ${fmt(w)} = ${fmt(part)}/${fmt(w)}`, `${fmt(part)} ÷ ${fmt(w)} × 100 = ${P}%`], hint: 'Write the part over the whole as a fraction, then change it to a fraction out of 100.',
        rows: bar(`${m(part)} = ?%`, '', `${m(w)} = 100%`), solved: bar(`${m(part)} = ${P}%`, '', `${m(w)} = 100%`),
      }
      return {
        ans: w, money, wrong: ok([(part * P) / 100, part * P, part + P, (part * 100) / (100 - P), w + part, ...near(w, 10)], w), vals: { p: P, part: m(part) }, key: `w${P}-${part}`, big: `${P}% of ? = ${m(part)}`,
        steps: [`${P}% is ${m(part)}, so 1% is ${fmt(part)} ÷ ${P}.`, `100% = ${fmt(part)} ÷ ${P} × 100 = ${m(w)}`], hint: `${P}% is the part you know. Find 1%, then 100%.`,
        rows: bar(`${P}% = ${m(part)}`, '', '100% = ?'), solved: bar(`${P}% = ${m(part)}`, '', `100% = ${m(w)}`),
      }
    }
    case 'sale': case 'off': {
      const d = pick([10, 15, 20, 25, 30, 40, 50])
      const price = wholeFor(d, 100, 3000) * (Math.random() < 0.5 ? 1 : 5)
      const off = (price * d) / 100, sale = price - off
      const ans = op === 'off' ? off : sale
      return {
        ans, money: true, wrong: ok([op === 'off' ? sale : off, price - d, price + off, (price * (100 - d)) / 10, ...near(ans, 10)], ans), vals: { price: peso(price), d }, key: `${op}${price}-${d}`,
        steps: [`Discount: ${d}% of ${peso(price)} = ${peso(off)}.`, ...(op === 'off' ? [] : [`Sale price: ${peso(price)} − ${peso(off)} = ${peso(sale)}. (Or ${100 - d}% of ${peso(price)}.)`])],
        hint: op === 'off' ? `Find ${d}% of the price.` : `Find ${d}% of the price and take it away, or find ${100 - d}% of the price.`,
        rows: [{ segs: [{ v: 100 - d, lab: `${100 - d}%`, cls: 'p1' }, { v: d, lab: `${d}% off`, cls: 'gone' }], total: `100% = ${peso(price)}` }],
        solved: [{ segs: [{ v: 100 - d, lab: peso(sale), cls: 'p1' }, { v: d, lab: peso(off), cls: 'gone' }], total: peso(price) }],
      }
    }
    case 'up': case 'down': case 'upnew': case 'downnew': {
      const up = op === 'up' || op === 'upnew'
      const P = pick(up ? [5, 10, 12, 15, 20, 25, 30, 40, 50, 75, 100] : [5, 10, 15, 20, 25, 30, 40, 50, 75])
      const old = wholeFor(P, 20, money ? 1500 : 800)
      const ch = (old * P) / 100, now = up ? old + ch : old - ch
      if (op === 'up' || op === 'down') return {
        ans: P, suf: '%', wrong: ok([ch, Math.round((ch / now) * 100), P + 5, P * 2, 100 - P, ...near(P, 5)].filter(x => x <= 100), P), vals: { old: m(old), now: m(now) }, key: `${op}${old}-${P}`,
        steps: [`Change: ${fmt(Math.max(old, now))} − ${fmt(Math.min(old, now))} = ${fmt(ch)}.`, `Compare with the old amount: ${fmt(ch)} ÷ ${fmt(old)} × 100 = ${P}%.`],
        hint: 'Find how much it changed, then compare the change with the OLD amount, not the new one.',
        rows: [{ who: 'old', segs: [{ v: 100, lab: m(old), cls: 'p1' }] }, { who: 'new', segs: up ? [{ v: 100, lab: '', cls: 'p1' }, { v: P, lab: '?%', cls: 'p2' }] : [{ v: 100 - P, lab: m(now), cls: 'p1' }, { v: P, lab: '?%', cls: 'gap' }] }],
        solved: [{ who: 'old', segs: [{ v: 100, lab: `${m(old)} = 100%`, cls: 'p1' }] }, { who: 'new', segs: up ? [{ v: 100, lab: '', cls: 'p1' }, { v: P, lab: `${P}%`, cls: 'p2' }] : [{ v: 100 - P, lab: m(now), cls: 'p1' }, { v: P, lab: `${P}%`, cls: 'gap' }] }],
      }
      return {
        ans: now, money, wrong: ok([ch, up ? old - ch : old + ch, old + P, (old * P) / 10, ...near(now, 5)], now), vals: { old: m(old), p: P }, key: `${op}${old}-${P}`,
        steps: [`${P}% of ${m(old)} = ${m(ch)}.`, `${m(old)} ${up ? '+' : '−'} ${m(ch)} = ${m(now)}. (Or ${up ? 100 + P : 100 - P}% of ${m(old)}.)`],
        hint: `Find ${P}% of the old amount, then ${up ? 'add it' : 'take it away'}.`,
        rows: [{ who: 'old', segs: [{ v: 100, lab: `${m(old)} = 100%`, cls: 'p1' }] }, { who: 'new', segs: up ? [{ v: 100, lab: '', cls: 'p1' }, { v: P, lab: `+${P}%`, cls: 'p2' }] : [{ v: 100 - P, lab: '?', cls: 'p1' }, { v: P, lab: `−${P}%`, cls: 'gap' }], total: up ? '?' : undefined }],
        solved: [{ who: 'old', segs: [{ v: 100, lab: m(old), cls: 'p1' }] }, { who: 'new', segs: up ? [{ v: 100, lab: m(old), cls: 'p1' }, { v: P, lab: m(ch), cls: 'p2' }] : [{ v: 100 - P, lab: m(now), cls: 'p1' }, { v: P, lab: m(ch), cls: 'gap' }], total: up ? m(now) : undefined }],
      }
    }
    default: {
      // VAT is 12%. Prices without VAT are multiples of ₱25, so every amount is whole pesos.
      const base = 25 * rand(2, 80), vat = (base * 12) / 100, full = base + vat
      const ans = op === 'vatadd' ? full : op === 'vatfree' ? base : vat
      return {
        ans, money: true, wrong: ok([op === 'vatfree' ? full - (full * 12) / 100 : full + vat, op === 'vatadd' ? base + 12 : base, op === 'vatamt' ? (full * 12) / 100 : vat, full, ...near(ans, 10)].map(x => Math.round(x)), ans),
        vals: { price: peso(op === 'vatadd' ? base : full) }, key: `${op}${base}`,
        steps: op === 'vatadd' ? [`VAT: 12% of ${peso(base)} = ${peso(vat)}.`, `${peso(base)} + ${peso(vat)} = ${peso(full)}. (Or 112% of ${peso(base)}.)`]
          : [`The price with VAT is 112% of the price without VAT.`, `1% = ${peso(full)} ÷ 112 = ${peso(base / 100)}, so 100% = ${peso(base)}.`, ...(op === 'vatamt' ? [`VAT = ${peso(full)} − ${peso(base)} = ${peso(vat)}.`] : [])],
        hint: op === 'vatadd' ? 'Find 12% of the price and add it.' : 'The price with VAT is 112%, not 100%. Taking 12% of it gives too much. Find 1% first: divide by 112.',
        rows: [{ segs: [{ v: 100, lab: op === 'vatadd' ? `${peso(base)} = 100%` : '100% = ?', cls: 'p1' }, { v: 12, lab: '12%', cls: 'p2' }], total: op === 'vatadd' ? '?' : `${peso(full)} = 112%` }],
        solved: [{ segs: [{ v: 100, lab: peso(base), cls: 'p1' }, { v: 12, lab: peso(vat), cls: 'p2' }], total: peso(full) }],
      }
    }
  }
}

function make(skill: string, c: Pct6Content, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  let G: Gen, q: string, si = -1, fil = c.cue[kind], unit: string | undefined
  if (kind === 'pctof' || kind === 'whatpct' || kind === 'whole') {
    G = gen(kind, false)
    q = kind === 'pctof' ? 'Find the percent of the number.' : kind === 'whatpct' ? 'What percent is it?' : 'Find the whole.'
  } else {
    const ops = OPS[kind]
    const pool = c.stories.map((s, i) => [s, i] as const).filter(([s]) => ops.includes(s.op))
    const [s, i] = pick(pool)
    si = i
    G = gen(s.op, s.money ?? kind !== 'word')
    const [name, name2] = names2(c.names)
    q = T(s.en, { name, name2, ...G.vals })
    fil = c.cue[s.op] ?? fil
    unit = s.unit
    G.big = undefined
  }
  const d: D46 = { kind, q, fil, big: G.big, fig: { rows: G.rows, solved: G.solved }, hint: G.hint, steps: G.steps, money: G.money, suf: G.suf, unit, v: { si } }
  return { skill, key: (si >= 0 ? `w${si}` : kind) + G.key, answer: G.ans, options: choices(G.ans, G.wrong), data: d }
}

const Draw: Draw = ({ fig, solved }) => <BarModel rows={solved ? fig.solved : fig.rows} />

export const pct6Engine = engine46({
  make,
  Draw,
  teach: () => ['pctof', 'discount', pick(['change', 'vat'])],
  intro: () => ({
    title: 'Percent of a price',
    lines: [
      'A ₱400 pair of shoes is 25% off. Draw a bar for ₱400 and call it 100%. Cut it into 4 equal units of 25%.',
      'One unit is ₱400 ÷ 4 = ₱100: that is the discount. The sale price is the other 3 units, ₱300 (75% of the price).',
      'Percent increase and decrease always compare the change with the OLD amount.',
      'VAT in the Philippines is 12%. A price with VAT is 112% of the price without VAT.',
    ],
    fig: { rows: [{ segs: [{ v: 75, lab: '75%', cls: 'p1' }, { v: 25, lab: '25% off', cls: 'gone' }], total: '₱400' }], solved: [{ segs: [{ v: 75, lab: '₱300', cls: 'p1' }, { v: 25, lab: '₱100', cls: 'gone' }], total: '₱400' }] },
  }),
  how: 'Solve. Draw a percent bar if it helps. Gumuhit ng bar kung makakatulong.',
})
