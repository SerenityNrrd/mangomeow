// Ratio, proportion and rates (Grade 6): equivalent ratios, simplest form, sharing in a ratio with a bar model,
// proportion with a ratio table (rice by the kilo, eggs by the tray), unit price and the better buy,
// speed, distance and time, and word problems (recipes, map scales, mixing).
import { Units } from './figs'
import { choices, engine46, fmt, gcd, names2, near, peso, pick, r4, rand, T, type D46, type Draw } from './kit'
import type { Item } from '../../parts'

type Kind = 'equiv' | 'simplify' | 'share' | 'proportion' | 'unitrate' | 'better' | 'speed' | 'word'
/** Something sold by the piece or the kilo: one "kilo of rice", many "kilos of rice", unit "kilo", table heading "kilos". */
interface Good { one: string; many: string; unit: string; col: string; price: [number, number] }
interface Mover { who: string; speed: [number, number] }
interface Story { op: 'recipe' | 'map' | 'share' | 'mix'; en: string; unit?: string; money?: boolean }
export interface Ratio6Content { kinds: Kind[]; cue: Record<string, string>; names: string[]; goods: Good[]; movers: Mover[]; stories: Story[] }

const rs = (a: number, b: number) => `${a}:${b}`
const val = (s: string) => { const [a, b] = s.split(':').map(Number); return a / b }

interface Gen { ans: number | string; wrong: (number | string)[]; q: string; big?: string; steps: string[]; hint: string; fig?: any; key: string; money?: boolean; unit?: string; vals?: Record<string, string | number> }

function coprime(lo: number, hi: number): [number, number] {
  for (;;) { const a = rand(lo, hi), b = rand(lo, hi); if (a !== b && gcd(a, b) === 1) return [a, b] }
}

function shareGen(money: boolean, three = Math.random() < 0.25): Gen {
  const [a, b] = coprime(1, 7)
  const c3 = three ? rand(1, 5) : 0
  const parts = three ? [a, b, c3] : [a, b]
  const n = parts.reduce((s, x) => s + x, 0)
  const u = money ? rand(2, 40) * 5 : rand(2, 25)
  const t = n * u
  const ask = pick(three ? ['big', 'small'] as const : ['big', 'small', 'diff'] as const)
  const big = Math.max(...parts), small = Math.min(...parts)
  const k = ask === 'big' ? big : ask === 'small' ? small : big - small
  const ans = k * u
  const m = (x: number) => (money ? peso(x) : fmt(x))
  return {
    ans, money, wrong: [u, t - ans, (ask === 'big' ? small : big) * u, t / 2, ans + u, ...near(ans, u)].filter(x => x > 0 && x !== ans && Number.isInteger(x)), key: `s${parts.join(':')}-${t}${ask}`,
    q: `${m(t)} is shared in the ratio ${parts.join(':')}. ${ask === 'big' ? 'What is the biggest share?' : ask === 'small' ? 'What is the smallest share?' : 'What is the difference between the two shares?'}`,
    vals: { t: m(t), r: parts.join(':'), ask: ask === 'big' ? 'the bigger share' : ask === 'small' ? 'the smaller share' : 'how much more the bigger share is' },
    steps: [`${parts.join(' + ')} = ${n} units in all.`, `${n} units = ${m(t)}, so 1 unit = ${m(t)} ÷ ${n} = ${m(u)}.`, `${k} unit${k > 1 ? 's' : ''} = ${k} × ${m(u)} = ${m(ans)}.`],
    hint: `Draw one bar for each share: ${parts.join(', ')} units. Find 1 unit first.`,
    fig: { t: 'share', parts, u, total: m(t), m: money },
  }
}

function make(skill: string, c: Ratio6Content, force?: string): Item {
  const kind = (force ?? pick(c.kinds)) as Kind
  let G: Gen, si = -1, fil = c.cue[kind]
  switch (kind) {
    case 'equiv': {
      const [a, b] = coprime(1, 9), m = rand(2, 9)
      const left = Math.random() < 0.5
      const ans = left ? a * m : b * m
      G = {
        ans, wrong: [left ? a + (b * m - b) : b + (a * m - a), left ? b * m : a * m, ans + 1, ans - 1, m, ...near(ans, 2)].filter(x => x > 0 && x !== ans), key: `e${a}${b}${m}${left}`,
        q: 'Find the missing number.', big: left ? `${a}:${b} = ?:${b * m}` : `${a}:${b} = ${a * m}:?`,
        steps: [left ? `${b} × ${m} = ${b * m}, so multiply ${a} by ${m} too.` : `${a} × ${m} = ${a * m}, so multiply ${b} by ${m} too.`, `${a}:${b} = ${a * m}:${b * m}`],
        hint: 'Equivalent ratios multiply both terms by the same number. Adding the same number does not work.',
        fig: { t: 'table', rows: [['', String(a), left ? '?' : String(a * m)], ['', String(b), left ? String(b * m) : '?']], heads: ['', '×1', `×${m}`] },
      }
      break
    }
    case 'simplify': {
      const [a, b] = coprime(1, 9), g = rand(2, 12)
      const ans = rs(a, b)
      const cands = [rs(b, a), rs(a, b + 1), rs(a + 1, b), rs(a + b, b), rs(a * g - 1, b * g)]
      G = {
        ans, wrong: [...new Set(cands)].filter(w => Math.abs(val(w) - val(ans)) > 1e-9), key: `r${a}${b}${g}`,
        q: 'Write the ratio in simplest form.', big: `${a * g}:${b * g}`,
        steps: [`The GCF of ${a * g} and ${b * g} is ${g}.`, `${a * g} ÷ ${g} = ${a} and ${b * g} ÷ ${g} = ${b}, so ${a * g}:${b * g} = ${ans}.`],
        hint: 'Divide both terms by their greatest common factor.',
      }
      break
    }
    case 'share': G = shareGen(true); break
    case 'proportion': {
      const g = pick(c.goods)
      const u = rand(g.price[0], g.price[1])
      let a: number, b: number
      do { a = rand(2, 9); b = rand(2, 12) } while (a === b)
      const p = a * u, ans = b * u
      G = {
        ans, money: true, wrong: [p + (b - a), p * b, u, ans + u, ans - u, Math.round((p * a) / b), ...near(ans, u)].filter(x => x > 0 && x !== ans && Number.isInteger(x)), key: `p${g.unit}${u}-${a}-${b}`,
        q: `${a} ${g.many} cost ${peso(p)}. At the same price, how much do ${b} ${g.many} cost?`,
        steps: [`1 ${g.unit}: ${peso(p)} ÷ ${a} = ${peso(u)}.`, `${b} ${g.col}: ${b} × ${peso(u)} = ${peso(ans)}.`],
        hint: 'Find the price of 1 first, then multiply.',
        fig: { t: 'table', heads: [g.col, String(a), '1', String(b)], rows: [['₱', fmt(p), '?', '?']] },
      }
      break
    }
    case 'unitrate': case 'better': {
      const g = pick(c.goods)
      if (kind === 'unitrate') {
        const u = rand(g.price[0], g.price[1]), n = rand(3, 12), p = n * u
        G = {
          ans: u, money: true, wrong: [p - n, n, p / 2, u + 1, u - 1, ...near(u)].filter(x => x > 0 && x !== u && Number.isInteger(x)), key: `u${g.unit}${u}-${n}`,
          q: `${n} ${g.many} cost ${peso(p)}. What is the price of 1 ${g.unit}?`,
          steps: [`${peso(p)} ÷ ${n} = ${peso(u)} per ${g.unit}.`], hint: `Share the price equally among the ${n} ${g.col}: divide.`,
          fig: { t: 'table', heads: [g.col, String(n), '1'], rows: [['₱', fmt(p), '?']] },
        }
      } else {
        const u1 = rand(g.price[0], g.price[1])
        let u2 = rand(g.price[0], g.price[1])
        const same = Math.random() < 0.15
        if (same) u2 = u1
        let n1 = rand(2, 9), n2 = rand(2, 12)
        while (n2 === n1) n2 = rand(2, 12)
        if (!same && u1 === u2) u2 = u1 + 1
        const ans = u1 < u2 ? 'Pack A' : u2 < u1 ? 'Pack B' : 'Same price'
        G = {
          ans, wrong: ['Pack A', 'Pack B', 'Same price'].filter(x => x !== ans), key: `b${g.unit}${u1}-${n1}-${u2}-${n2}`,
          q: `Pack A: ${n1} ${g.many} for ${peso(n1 * u1)}. Pack B: ${n2} ${g.many} for ${peso(n2 * u2)}. Which costs less for each ${g.unit}?`,
          steps: [`Pack A: ${peso(n1 * u1)} ÷ ${n1} = ${peso(u1)} per ${g.unit}.`, `Pack B: ${peso(n2 * u2)} ÷ ${n2} = ${peso(u2)} per ${g.unit}.`, ans === 'Same price' ? 'They cost the same for each one.' : `${ans} costs less for each ${g.unit}.`],
          hint: 'The bigger pack is not always cheaper. Find the price of 1 in each pack.',
        }
      }
      break
    }
    case 'speed': {
      const mv = pick(c.movers)
      const s = rand(mv.speed[0], mv.speed[1]), t = rand(2, 6)
      const d = s * t
      const ask = pick(['s', 'd', 't'] as const)
      const ans = ask === 's' ? s : ask === 'd' ? d : t
      const wrong = ask === 's' ? [d * t, d - t, s + t, ...near(s, 2)] : ask === 'd' ? [s + t, s * (t + 1), d / 2, ...near(d, s)] : [d - s, s / t, t + 1, t - 1, ...near(t)]
      const q = ask === 's' ? `${cap(mv.who)} travels ${d} km in ${t} hours. What is its average speed, in km per hour?` : ask === 'd' ? `${cap(mv.who)} travels at ${s} km per hour. How far does it go in ${t} hours, in km?` : `${cap(mv.who)} travels ${d} km at ${s} km per hour. How many hours does the trip take?`
      G = {
        ans, wrong: wrong.filter(x => x > 0 && x !== ans && Number.isInteger(x)), key: `v${mv.who}${s}-${t}${ask}`, q, unit: ask === 's' ? 'km/h' : ask === 'd' ? 'km' : 'hours',
        steps: ask === 's' ? [`Speed = distance ÷ time`, `${d} ÷ ${t} = ${s} km/h`] : ask === 'd' ? [`Distance = speed × time`, `${s} × ${t} = ${d} km`] : [`Time = distance ÷ speed`, `${d} ÷ ${s} = ${t} hours`],
        hint: ask === 's' ? 'Speed is how far in 1 hour: distance ÷ time.' : ask === 'd' ? 'Each hour it goes the same distance: speed × time.' : 'How many hours of the speed fit in the distance? Distance ÷ speed.',
        fig: { t: 'table', heads: ['hours', '1', String(t)], rows: [['km', ask === 's' ? '?' : String(s), ask === 'd' ? '?' : String(d)]] },
      }
      break
    }
    default: {
      si = rand(0, c.stories.length - 1)
      const s = c.stories[si]
      fil = c.cue[s.op] ?? fil
      const [name, name2] = names2(c.names)
      if (s.op === 'share') { G = shareGen(!!s.money, false) }
      else if (s.op === 'recipe') {
        // a cups for b pieces; how many cups for k × b pieces?
        const a = rand(1, 4), b = pick([6, 8, 10, 12, 15]), m = pick([2, 3, 4, 5]), half = b % 2 === 0 && Math.random() < 0.3
        const pieces = half ? b / 2 * (2 * m + 1) : b * m
        const ans = r4((a * pieces) / b)
        if (!Number.isInteger(ans * 2)) return make(skill, c, force)
        G = { ans, wrong: [a + pieces - b, a * pieces, ans + a, ans + 1, Math.abs(ans - 1) || ans + 2].filter(x => x > 0 && x !== ans), key: `rc${a}-${b}-${pieces}`, q: '', vals: { a, b, n: pieces }, steps: [`${fmt(pieces)} pieces is ${fmt(pieces)} ÷ ${b} = ${fmt(pieces / b)} times the recipe.`, `${a} × ${fmt(pieces / b)} = ${fmt(ans)}`], hint: `How many times bigger is the new batch? ${fmt(pieces)} ÷ ${b}.`, fig: { t: 'table', heads: ['', '×1', `×${fmt(pieces / b)}`], rows: [['pieces', String(b), fmt(pieces)], [s.unit ?? 'cups', String(a), '?']] } }
      } else if (s.op === 'map') {
        const k = pick([2, 5, 10, 20, 25, 50]), cm = rand(2, 15)
        const ans = cm * k
        G = { ans, wrong: [cm + k, k, ans + k, ans * 10, ...near(ans, k)].filter(x => x > 0 && x !== ans), key: `mp${k}-${cm}`, q: '', vals: { k, cm }, steps: [`1 cm on the map is ${k} km.`, `${cm} × ${k} = ${fmt(ans)} km`], hint: 'Each centimeter on the map stands for the same distance: multiply.', fig: { t: 'table', heads: ['map (cm)', '1', String(cm)], rows: [['real (km)', String(k), '?']] } }
      } else {
        const [a, b] = coprime(1, 5), m = rand(2, 8), have = a * m
        const ans = b * m
        G = { ans, wrong: [b + (have - a), have, ans + b, ans - b, ...near(ans, 2)].filter(x => x > 0 && x !== ans), key: `mx${a}${b}${m}`, q: '', vals: { a, b, x: have }, steps: [`${have} is ${m} times ${a}.`, `So use ${m} times ${b}: ${m} × ${b} = ${ans}.`], hint: `The ratio stays ${a}:${b}. How many times ${a} is ${have}?`, fig: { t: 'table', heads: ['', '×1', `×${m}`], rows: [['', String(a), String(have)], ['', String(b), '?']] } }
      }
      G.q = T(s.en, { name, name2, ...(G.vals ?? {}) })
      G.unit = s.unit ?? G.unit
      G.big = undefined
    }
  }
  const d: D46 = { kind, q: G.q, fil, big: G.big, fig: G.fig, hint: G.hint, steps: G.steps, money: G.money, unit: G.unit, v: { si } }
  const options = typeof G.ans === 'number' ? choices(G.ans, G.wrong as number[]) : choices(G.ans, G.wrong as string[])
  return { skill, key: (si >= 0 ? `w${si}` : kind) + G.key, answer: G.ans, options, data: d }
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** A ratio table: a header row and one or two rows of values, "?" for the one to find. */
function Table({ heads, rows }: { heads: string[]; rows: string[][] }) {
  return (
    <table class="m46-rt">
      <thead><tr>{heads.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} class={v === '?' ? 'q' : ''}>{v}</td>)}</tr>)}</tbody>
    </table>
  )
}

const Draw: Draw = ({ fig, solved }) => {
  if (!fig) return null
  if (fig.t === 'table') return <Table heads={fig.heads} rows={fig.rows} />
  if (fig.t === 'share') {
    const m = (x: number) => (fig.m ? peso(x) : fmt(x))
    return <Units whole={`${fig.total} in all`} rows={fig.parts.map((n: number, i: number) => ({ who: ['A', 'B', 'C'][i], n, lab: solved ? m(fig.u) : '', cls: i === 1 ? 'p2' : 'p1', total: solved ? m(n * fig.u) : undefined }))} />
  }
  return null
}

export const ratio6Engine = engine46({
  make,
  Draw,
  teach: () => ['equiv', 'share', pick(['proportion', 'speed'])],
  intro: () => ({
    title: 'Same ratio, bigger amounts',
    lines: [
      'A bibingka recipe uses 2 cups of rice flour for every 3 cups of coconut milk. The ratio is 2:3.',
      'For a double batch, both amounts double: 4:6. A ratio table keeps the two rows in step: multiply both by the same number.',
      'To share in a ratio, draw a bar of equal units for each person. Find what 1 unit is worth, then each share.',
      'A rate compares two different things: ₱50 per kilo, 40 km per hour. Find the amount for 1 first.',
    ],
    fig: { t: 'table', heads: ['', '×1', '×2', '×3'], rows: [['flour', '2', '4', '6'], ['milk', '3', '6', '9']] },
  }),
  how: 'Solve. Use a bar model or a ratio table. Gumamit ng bar model o ratio table.',
})
